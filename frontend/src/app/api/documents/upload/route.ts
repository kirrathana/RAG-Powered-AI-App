import { NextRequest, NextResponse } from 'next/server';
import { DocumentChunker } from '@/lib/rag/chunker';
import { computeEmbedding } from '@/lib/rag/embeddings';
import { serverlessVectorStore } from '@/lib/rag/vectorStore';
import { DocumentChunk } from '@/lib/rag/types';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { detail: 'No file uploaded. Please select a valid PDF or Markdown document.' },
        { status: 400 }
      );
    }

    const filename = file.name;
    const lowerName = filename.toLowerCase();
    if (!lowerName.endsWith('.pdf') && !lowerName.endsWith('.md') && !lowerName.endsWith('.txt')) {
      return NextResponse.json(
        { detail: 'Unsupported file format. Please upload a PDF (.pdf) or Markdown (.md) document.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileSize = buffer.length;

    let fullText = '';
    let pageCount = 1;

    if (lowerName.endsWith('.pdf')) {
      try {
        // Dynamic require to avoid client bundling issues
        // @ts-ignore
        const pdf = (await import('pdf-parse')).default || (await import('pdf-parse'));
        const pdfData = await pdf(buffer);
        fullText = pdfData.text || '';
        pageCount = pdfData.numpages || 1;
      } catch (pdfErr: any) {
        console.warn('PDF parsing error, falling back to text extraction:', pdfErr);
        fullText = buffer.toString('utf-8', 0, Math.min(buffer.length, 50000));
      }
    } else {
      fullText = buffer.toString('utf-8');
      pageCount = Math.max(1, Math.ceil(fullText.length / 3000));
    }

    if (!fullText.trim()) {
      return NextResponse.json(
        { detail: 'The uploaded file does not contain readable textual content.' },
        { status: 400 }
      );
    }

    // Chunk text
    const chunker = new DocumentChunker(600, 100);
    const rawChunks = chunker.chunkText(fullText, 1);

    if (rawChunks.length === 0) {
      return NextResponse.json(
        { detail: 'Failed to split document into meaningful chunks.' },
        { status: 400 }
      );
    }

    // Embed and index chunks
    const baseSlug = filename.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 16);
    const indexedChunks: DocumentChunk[] = [];

    for (const rc of rawChunks) {
      const chunkId = `doc_${baseSlug}_c${rc.chunk_index}`;
      const emb = await computeEmbedding(rc.content);

      indexedChunks.push({
        id: chunkId,
        content: rc.content,
        metadata: {
          document_name: filename,
          page_number: rc.page_number,
          chunk_id: chunkId,
        },
        embedding: emb,
      });
    }

    await serverlessVectorStore.addChunks(filename, indexedChunks, fileSize, pageCount);

    return NextResponse.json({
      filename,
      status: 'indexed',
      chunks_created: indexedChunks.length,
      page_count: pageCount,
      file_size_bytes: fileSize,
      message: `Successfully ingested and indexed '${filename}' into the vector store.`,
    });
  } catch (error: any) {
    console.error('Document upload error:', error);
    return NextResponse.json(
      { detail: error.message || 'Failed to process document upload.' },
      { status: 500 }
    );
  }
}
