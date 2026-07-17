'use strict';

const fs = require('fs');
const path = require('path');

const KB_DIR = path.join(__dirname, '../knowledge-base');

/**
 * Load all .txt documents from the knowledge-base directory.
 * Returns array of { id, filename, content, metadata }
 */
async function loadDocuments() {
  const docs = [];

  if (!fs.existsSync(KB_DIR)) {
    console.warn('[RAG Loader] Knowledge base directory not found:', KB_DIR);
    return docs;
  }

  const files = fs.readdirSync(KB_DIR).filter(f => f.endsWith('.txt'));

  for (const filename of files) {
    const filepath = path.join(KB_DIR, filename);
    const content = fs.readFileSync(filepath, 'utf-8').trim();
    if (!content) continue;

    const id = filename.replace('.txt', '');
    const metadata = extractMetadata(filename, content);

    docs.push({ id, filename, content, metadata });
  }

  return docs;
}

function extractMetadata(filename, content) {
  // Extract tags from filename patterns
  const tags = [];
  if (filename.includes('scheme') || filename.includes('svanidhi') || filename.includes('msme')) {
    tags.push('government', 'schemes');
  }
  if (filename.includes('payment') || filename.includes('upi') || filename.includes('qr')) {
    tags.push('digital_payments');
  }
  if (filename.includes('seo') || filename.includes('listing') || filename.includes('marketing')) {
    tags.push('marketing', 'seo');
  }
  if (filename.includes('customer')) {
    tags.push('customer_engagement');
  }
  if (filename.includes('record')) {
    tags.push('accounting', 'records');
  }

  // Extract title from first line if it starts with #
  const firstLine = content.split('\n')[0];
  const title = firstLine.startsWith('#') ? firstLine.replace(/^#+\s*/, '') : filename.replace('.txt', '').replace(/-/g, ' ');

  return { tags, title, source: filename };
}

module.exports = { loadDocuments };
