'use strict';

/**
 * TF-IDF based retriever — lightweight, no external vector DB required.
 * Fully modular: replace buildIndex() and search() to plug in any vector store.
 *
 * To replace with a vector database:
 * 1. Replace buildIndex() with code that upserts embeddings to your DB
 * 2. Replace search() with a similarity query against your DB
 * 3. Return the same { chunk, score } array format
 */

// Simple TF-IDF implementation without external dependencies
let _index = null;

function buildIndex(chunks) {
  _index = new TFIDFIndex(chunks);
}

function search(query, chunks, topK = 5) {
  if (!_index) return [];
  return _index.query(query, topK);
}

// ─── TF-IDF Index ─────────────────────────────────────────────────────────────
class TFIDFIndex {
  constructor(chunks) {
    this.chunks = chunks;
    this.vocabulary = new Map();
    this.docVectors = [];
    this._build();
  }

  _tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2 && !STOP_WORDS.has(t));
  }

  _build() {
    // Build vocabulary and term frequencies
    const docTermFreqs = this.chunks.map(chunk => {
      const tokens = this._tokenize(chunk.text);
      const tf = new Map();
      for (const token of tokens) {
        tf.set(token, (tf.get(token) || 0) + 1);
      }
      return { tf, length: tokens.length };
    });

    // Document frequencies
    const df = new Map();
    for (const { tf } of docTermFreqs) {
      for (const term of tf.keys()) {
        df.set(term, (df.get(term) || 0) + 1);
      }
    }

    // Assign vocabulary indices
    let idx = 0;
    for (const term of df.keys()) {
      this.vocabulary.set(term, idx++);
    }

    const N = this.chunks.length;

    // Build TF-IDF vectors
    this.docVectors = docTermFreqs.map(({ tf, length }) => {
      const vec = new Map();
      for (const [term, count] of tf) {
        const termIdx = this.vocabulary.get(term);
        const termTF = length > 0 ? count / length : 0;
        const termIDF = Math.log((N + 1) / ((df.get(term) || 0) + 1));
        vec.set(termIdx, termTF * termIDF);
      }
      return vec;
    });
  }

  _queryVector(query) {
    const tokens = this._tokenize(query);
    const tf = new Map();
    for (const token of tokens) {
      tf.set(token, (tf.get(token) || 0) + 1);
    }
    const vec = new Map();
    for (const [term, count] of tf) {
      const termIdx = this.vocabulary.get(term);
      if (termIdx === undefined) continue;
      vec.set(termIdx, count / tokens.length);
    }
    return vec;
  }

  _cosineSimilarity(vecA, vecB) {
    let dot = 0;
    let normA = 0;
    let normB = 0;

    for (const [idx, val] of vecA) {
      normA += val * val;
      if (vecB.has(idx)) {
        dot += val * vecB.get(idx);
      }
    }
    for (const [, val] of vecB) {
      normB += val * val;
    }

    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom > 0 ? dot / denom : 0;
  }

  query(queryText, topK) {
    const qVec = this._queryVector(queryText);
    const scores = this.docVectors.map((docVec, i) => ({
      chunk: this.chunks[i],
      score: this._cosineSimilarity(qVec, docVec),
    }));

    return scores
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .filter(r => r.score > 0);
  }
}

// ─── Stop Words ───────────────────────────────────────────────────────────────
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be',
  'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
  'would', 'could', 'should', 'may', 'might', 'can', 'that', 'this',
  'it', 'its', 'they', 'them', 'their', 'which', 'who', 'what', 'how',
  'when', 'where', 'not', 'no', 'so', 'if', 'then', 'than', 'also',
  'into', 'about', 'up', 'out', 'more', 'some', 'any', 'all', 'both',
]);

module.exports = { buildIndex, search };
