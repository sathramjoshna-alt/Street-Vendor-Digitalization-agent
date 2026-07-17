'use strict';

const MAX_CONTEXT_CHARS = 3000;

/**
 * Assemble retrieved chunks into a context string for the prompt.
 * @param {Array} results - [{ chunk, score }]
 * @returns {string}
 */
function buildContext(results) {
  if (!results || results.length === 0) {
    return 'No specific context retrieved from knowledge base.';
  }

  let context = '';
  for (const { chunk, score } of results) {
    if (context.length > MAX_CONTEXT_CHARS) break;

    const source = chunk.metadata?.title || chunk.filename || chunk.docId;
    const section = `\n[Source: ${source}]\n${chunk.text.trim()}\n`;
    context += section;
  }

  return context.trim();
}

module.exports = { buildContext };
