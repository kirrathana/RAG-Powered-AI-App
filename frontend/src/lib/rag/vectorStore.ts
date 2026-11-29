import { DocumentChunk, RetrievedChunk, DocumentInfo } from './types';
import { cosineSimilarity } from './embeddings';
import seedChunksData from './seed_chunks.json';
import { getTursoClient, ensureDatabaseTables } from '@/lib/db/turso';

// In-memory fallback cache for dynamic uploaded documents (development mode)
const dynamicChunks: DocumentChunk[] = [];
const dynamicDocs: Map<string, { pageCount: number; chunkCount: number; fileSize: number; createdAt: string; chunkIds: string[] }> = new Map();

export class VectorStore {
  private seedChunks: DocumentChunk[];

  constructor() {
    this.seedChunks = (seedChunksData as any[]) || [];
  }

  /**
   * Returns list of all indexed documents (combines bundled seed documents and uploaded documents).
   */
  async listDocuments(): Promise<DocumentInfo[]> {
    const docMap = new Map<string, DocumentInfo>();

    // 1. Seed Documents aggregation
    for (const ch of this.seedChunks) {
      const docName = ch.metadata.document_name;
      const page = ch.metadata.page_number || 1;
      const existing = docMap.get(docName) || {
        id: docName,
        filename: docName,
        page_count: 1,
        chunk_count: 0,
        file_size_bytes: 32768,
        created_at: 'Bundled Knowledge Base',
        status: 'indexed',
      };
      existing.page_count = Math.max(existing.page_count, page);
      existing.chunk_count += 1;
      docMap.set(docName, existing);
    }

    // 2. Persistent Uploaded Documents from Turso (if configured)
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const rs = await client.execute(
          `SELECT id, filename, page_count, chunk_count, file_size_bytes, created_at FROM documents ORDER BY filename ASC`
        );
        for (const row of rs.rows) {
          const filename = String(row.filename);
          docMap.set(filename, {
            id: String(row.id),
            filename,
            page_count: Number(row.page_count || 1),
            chunk_count: Number(row.chunk_count || 0),
            file_size_bytes: Number(row.file_size_bytes || 0),
            created_at: String(row.created_at || 'Active'),
            status: 'indexed',
          });
        }
      } catch (err) {
        console.warn('Failed to load documents from Turso:', err);
      }
    } else {
      // Fallback: in-memory dynamicDocs
      dynamicDocs.forEach((val, docName) => {
        docMap.set(docName, {
          id: docName,
          filename: docName,
          page_count: val.pageCount,
          chunk_count: val.chunkCount,
          file_size_bytes: val.fileSize,
          created_at: val.createdAt,
          status: 'indexed',
        });
      });
    }

    const result = Array.from(docMap.values());
    return result.sort((a, b) => a.filename.localeCompare(b.filename));
  }

  /**
   * Returns total chunk count across seed chunks and uploaded documents.
   */
  async getTotalChunks(): Promise<number> {
    let uploadedCount = 0;
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const rs = await client.execute(`SELECT SUM(chunk_count) as total FROM documents`);
        if (rs.rows.length > 0 && rs.rows[0].total !== null) {
          uploadedCount = Number(rs.rows[0].total || 0);
        }
      } catch {
        uploadedCount = dynamicChunks.length;
      }
    } else {
      uploadedCount = dynamicChunks.length;
    }

    return this.seedChunks.length + uploadedCount;
  }

  /**
   * Adds newly uploaded chunks into Upstash Vector via REST API and persists metadata in Turso.
   * Throws an error if Upstash upsert fails to ensure no false success.
   */
  async addChunks(
    docName: string,
    chunks: DocumentChunk[],
    fileSize: number = 0,
    maxPage: number = 1
  ): Promise<void> {
    const chunkIds = chunks.map((c) => c.id);
    const now = new Date().toISOString();

    // 1. Ensure re-uploading a document replaces its old vectors
    await this.deleteDocument(docName);

    // 2. Upstash Vector integration via POST /upsert
    const upstashUrl = process.env.UPSTASH_VECTOR_REST_URL;
    const upstashToken = process.env.UPSTASH_VECTOR_REST_TOKEN;

    if (upstashUrl && upstashToken) {
      const normalizedUrl = upstashUrl.replace(/\/+$/, '');
      const vectors = chunks.map((ch) => ({
        id: ch.id,
        vector: ch.embedding,
        metadata: {
          document_name: ch.metadata.document_name,
          page_number: ch.metadata.page_number || 1,
          chunk_id: ch.metadata.chunk_id || ch.id,
          content: ch.content,
        },
      }));

      const res = await fetch(`${normalizedUrl}/upsert`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vectors),
      });

      if (!res.ok) {
        const errorText = await res.text().catch(() => '');
        throw new Error(`Upstash Vector upsert failed (${res.status} ${res.statusText}): ${errorText}`);
      }
    } else {
      console.warn('UPSTASH_VECTOR credentials not configured; saving chunks to local serverless memory.');
      for (const c of chunks) {
        dynamicChunks.push(c);
      }
    }

    // 3. Persist document metadata and chunk IDs to Turso (if configured)
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        await client.execute({
          sql: `INSERT OR REPLACE INTO documents (id, filename, page_count, chunk_count, file_size_bytes, created_at, chunk_ids_json) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [docName, docName, maxPage, chunks.length, fileSize, now, JSON.stringify(chunkIds)],
        });
      } catch (err) {
        console.warn('Failed to save document record in Turso:', err);
      }
    }

    // Always update in-memory cache for fast dev/hot-lambda resolution
    dynamicDocs.set(docName, {
      pageCount: maxPage,
      chunkCount: chunks.length,
      fileSize,
      createdAt: now,
      chunkIds,
    });
  }

  /**
   * Deletes a document and actually removes its vectors from Upstash Vector via POST /delete.
   */
  async deleteDocument(docName: string): Promise<boolean> {
    let chunkIdsToDelete: string[] = [];

    // Retrieve chunk IDs from Turso or memory
    const client = getTursoClient();
    if (client) {
      try {
        await ensureDatabaseTables();
        const rs = await client.execute({
          sql: `SELECT chunk_ids_json FROM documents WHERE filename = ? OR id = ?`,
          args: [docName, docName],
        });
        if (rs.rows.length > 0 && rs.rows[0].chunk_ids_json) {
          try {
            chunkIdsToDelete = JSON.parse(String(rs.rows[0].chunk_ids_json));
          } catch {
            chunkIdsToDelete = [];
          }
        }
        await client.execute({
          sql: `DELETE FROM documents WHERE filename = ? OR id = ?`,
          args: [docName, docName],
        });
      } catch (err) {
        console.warn('Turso delete document warning:', err);
      }
    }

    // If chunk IDs not found in Turso, check memory
    if (chunkIdsToDelete.length === 0 && dynamicDocs.has(docName)) {
      chunkIdsToDelete = dynamicDocs.get(docName)?.chunkIds || [];
    }

    if (chunkIdsToDelete.length === 0) {
      chunkIdsToDelete = dynamicChunks
        .filter((c) => c.metadata.document_name === docName)
        .map((c) => c.id);
    }

    // Actually delete vectors from Upstash Vector using POST /delete
    const upstashUrl = process.env.UPSTASH_VECTOR_REST_URL;
    const upstashToken = process.env.UPSTASH_VECTOR_REST_TOKEN;

    if (upstashUrl && upstashToken && chunkIdsToDelete.length > 0) {
      try {
        const normalizedUrl = upstashUrl.replace(/\/+$/, '');
        const res = await fetch(`${normalizedUrl}/delete`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${upstashToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(chunkIdsToDelete),
        });
        if (!res.ok) {
          console.warn(`Upstash Vector delete returned status ${res.status}`);
        }
      } catch (e) {
        console.warn('Upstash vector delete error:', e);
      }
    }

    // Clean up local in-memory records
    dynamicDocs.delete(docName);
    for (let i = dynamicChunks.length - 1; i >= 0; i--) {
      if (dynamicChunks[i].metadata.document_name === docName) {
        dynamicChunks.splice(i, 1);
      }
    }

    // Remove from seed chunks if present
    for (let i = this.seedChunks.length - 1; i >= 0; i--) {
      if (this.seedChunks[i].metadata.document_name === docName) {
        this.seedChunks.splice(i, 1);
      }
    }

    return true;
  }

  /**
   * Executes semantic similarity search against both bundled seed chunks and Upstash Vector.
   * Merges results, applies hybrid keyword boost, sorts by similarity, and respects topK and threshold.
   */
  async search(
    queryEmbedding: number[],
    queryText: string = '',
    topK: number = 4,
    threshold: number = 0.25
  ): Promise<RetrievedChunk[]> {
    const scoredMap = new Map<string, RetrievedChunk>();
    const queryWords = queryText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);

    const applyLexicalBoost = (content: string, baseScore: number): number => {
      if (queryWords.length === 0) return baseScore;
      const text = content.toLowerCase();
      let matches = 0;
      for (const w of queryWords) {
        if (text.includes(w)) matches++;
      }
      if (matches > 0) {
        const boost = Math.min(0.15, (matches / queryWords.length) * 0.15);
        return baseScore + boost;
      }
      return baseScore;
    };

    // 1. Search bundled seed chunks locally with cosine similarity
    for (const ch of this.seedChunks) {
      if (queryEmbedding && ch.embedding && ch.embedding.length === queryEmbedding.length) {
        let sim = cosineSimilarity(queryEmbedding, ch.embedding);
        sim = applyLexicalBoost(ch.content, sim);

        if (sim >= threshold) {
          const chunkId = ch.metadata.chunk_id || ch.id;
          scoredMap.set(chunkId, {
            document_name: ch.metadata.document_name,
            page_number: ch.metadata.page_number || 1,
            chunk_id: chunkId,
            content: ch.content,
            similarity_score: sim,
          });
        }
      }
    }

    // 2. Search Upstash Vector via POST /query
    const upstashUrl = process.env.UPSTASH_VECTOR_REST_URL;
    const upstashToken = process.env.UPSTASH_VECTOR_REST_TOKEN;

    if (upstashUrl && upstashToken && queryEmbedding && queryEmbedding.length === 384) {
      try {
        const normalizedUrl = upstashUrl.replace(/\/+$/, '');
        const queryRes = await fetch(`${normalizedUrl}/query`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${upstashToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            vector: queryEmbedding,
            topK: topK * 2,
            includeMetadata: true,
            includeVectors: false,
          }),
        });

        if (queryRes.ok) {
          const data = await queryRes.json();
          const results = data.result || [];
          for (const item of results) {
            const meta = item.metadata || {};
            const chunkId = meta.chunk_id || item.id;
            let score = typeof item.score === 'number' ? item.score : 0;
            const content = meta.content || '';
            score = applyLexicalBoost(content, score);

            if (score >= threshold) {
              const existing = scoredMap.get(chunkId);
              if (!existing || score > existing.similarity_score) {
                scoredMap.set(chunkId, {
                  document_name: meta.document_name || 'Uploaded Document',
                  page_number: Number(meta.page_number || 1),
                  chunk_id: chunkId,
                  content,
                  similarity_score: score,
                });
              }
            }
          }
        } else {
          console.warn(`Upstash Vector query returned ${queryRes.status}: ${queryRes.statusText}`);
        }
      } catch (err) {
        console.warn('Upstash vector query error:', err);
      }
    } else {
      // Fallback: search in-memory dynamic chunks
      for (const ch of dynamicChunks) {
        if (queryEmbedding && ch.embedding && ch.embedding.length === queryEmbedding.length) {
          let sim = cosineSimilarity(queryEmbedding, ch.embedding);
          sim = applyLexicalBoost(ch.content, sim);

          if (sim >= threshold) {
            const chunkId = ch.metadata.chunk_id || ch.id;
            const existing = scoredMap.get(chunkId);
            if (!existing || sim > existing.similarity_score) {
              scoredMap.set(chunkId, {
                document_name: ch.metadata.document_name,
                page_number: ch.metadata.page_number || 1,
                chunk_id: chunkId,
                content: ch.content,
                similarity_score: sim,
              });
            }
          }
        }
      }
    }

    // 3. Sort all merged candidates descending by similarity score
    const allRetrieved = Array.from(scoredMap.values());
    allRetrieved.sort((a, b) => b.similarity_score - a.similarity_score);

    return allRetrieved.slice(0, topK);
  }
}

export const serverlessVectorStore = new VectorStore();
