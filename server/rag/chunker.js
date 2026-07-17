'use strict';

const CHUNK_SIZE = 400;     // characters per chunk
const CHUNK_OVERLAP = 80;   // overlap between chunks

/**
 * Split documents into overlapping text chunks.
 * Returns array of { id, docId, filename, text, metadata, chunkIndex }
 */
function chunkDocuments(docs) {
  const chunks = [];

  for (const doc of docs) {
    const paragraphs = doc.content.split(/\n{2,}/);
    let buffer = '';
    let chunkIndex = 0;

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;

      if (buffer.length + trimmed.length < CHUNK_SIZE) {
        buffer += (buffer ? ' ' : '') + trimmed;
      } else {
        if (buffer) {
          chunks.push(makeChunk(doc, buffer, chunkIndex++));
        }
        // Carry overlap from previous buffer
        const overlap = buffer.slice(-CHUNK_OVERLAP);
        buffer = overlap ? overlap + ' ' + trimmed : trimmed;
      }
    }

    if (buffer.trim()) {
      chunks.push(makeChunk(doc, buffer.trim(), chunkIndex++));
    }
  }

  return chunks;
}

function makeChunk(doc, text, index) {
  return {
    id: `${doc.id}_chunk_${index}`,
    docId: doc.id,
    filename: doc.filename,
    text,
    metadata: doc.metadata,
    chunkIndex: index,
  };
}

module.exports = { chunkDocuments };
