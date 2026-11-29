/**
 * Document Chunker for Nexus AI RAG Pipeline.
 * Target chunk size: 600 tokens (~2400 characters)
 * Chunk overlap: 100 tokens (~400 characters)
 */

export interface RawChunk {
  content: string;
  chunk_index: number;
  page_number: number;
}

export class DocumentChunker {
  private targetTokens: number;
  private overlapTokens: number;
  private charsPerToken: number = 4;

  constructor(targetTokens = 600, overlapTokens = 100) {
    this.targetTokens = targetTokens;
    this.overlapTokens = overlapTokens;
  }

  chunkText(text: string, pageNumber: number = 1): RawChunk[] {
    const cleanText = text.replace(/\r\n/g, '\n').trim();
    if (!cleanText) return [];

    const targetChars = this.targetTokens * this.charsPerToken;
    const overlapChars = this.overlapTokens * this.charsPerToken;
    const stepChars = targetChars - overlapChars;

    // Split on paragraphs first to preserve semantic cohesion
    const paragraphs = cleanText.split(/\n\s*\n/);
    const chunks: RawChunk[] = [];
    let currentChunk = '';
    let chunkIdx = 1;

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;

      if ((currentChunk + '\n\n' + trimmed).length <= targetChars) {
        currentChunk = currentChunk ? `${currentChunk}\n\n${trimmed}` : trimmed;
      } else {
        if (currentChunk) {
          chunks.push({
            content: currentChunk.trim(),
            chunk_index: chunkIdx++,
            page_number: pageNumber,
          });

          // Retain overlap tail
          const tail = currentChunk.slice(-overlapChars);
          currentChunk = `${tail}\n\n${trimmed}`;
        } else {
          // Paragraph itself is larger than targetChars - slice into step slices
          let start = 0;
          while (start < trimmed.length) {
            const end = Math.min(start + targetChars, trimmed.length);
            chunks.push({
              content: trimmed.substring(start, end).trim(),
              chunk_index: chunkIdx++,
              page_number: pageNumber,
            });
            start += stepChars;
          }
          currentChunk = '';
        }
      }
    }

    if (currentChunk.trim().length > 0) {
      chunks.push({
        content: currentChunk.trim(),
        chunk_index: chunkIdx++,
        page_number: pageNumber,
      });
    }

    return chunks;
  }
}
