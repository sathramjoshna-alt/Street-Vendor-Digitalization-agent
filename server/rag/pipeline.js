'use strict';

/**
 * RAG Pipeline — orchestrates document loading, chunking, indexing, and retrieval.
 * Modular design: swap retriever.js for a vector DB without changing other files.
 */

const { loadDocuments } = require('./loader');
const { chunkDocuments } = require('./chunker');
const { buildIndex, search } = require('./retriever');
const { buildContext } = require('./context');

let _initialized = false;
let _chunks = [];

async function initRAG() {
  const docs = await loadDocuments();
  _chunks = chunkDocuments(docs);
  buildIndex(_chunks);
  _initialized = true;
  console.log(`[RAG] Indexed ${_chunks.length} chunks from ${docs.length} documents.`);
}

function isReady() {
  return _initialized && _chunks.length > 0;
}

/**
 * Run RAG retrieval for a query.
 * @param {string} query - user query
 * @param {object} filters - { business_type, location, keywords }
 * @param {number} topK - number of chunks to retrieve
 * @returns {string} assembled context string
 */
function retrieve(query, filters = {}, topK = 5) {
  if (!_initialized) return '';
  const queryText = buildQueryString(query, filters);
  const results = search(queryText, _chunks, topK);
  return buildContext(results);
}

function buildQueryString(query, filters) {
  const parts = [query];
  if (filters.business_type) parts.push(filters.business_type);
  if (filters.location) parts.push(filters.location);
  if (filters.keywords) parts.push(...filters.keywords);
  return parts.join(' ');
}

module.exports = { initRAG, retrieve, isReady };
