import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: false,
  headerIds: false,
  mangle: false
});

function plain(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Render a trusted markdown document and build a table of contents.
 */
export function parseDoc(md, { numbered = false, dropTitle = false } = {}) {
  let source = md.replace(/\r\n/g, '\n');

  if (dropTitle) {
    source = source.replace(/^#\s+[^\n]*\n+/, '');
  }

  const toc = [];
  const usedIds = new Set();
  let h2 = 0;
  let h3 = 0;

  let html = marked.parse(source);

  html = html.replace(/<h([123])>([\s\S]*?)<\/h\1>/g, (full, level, inner) => {
    const text = plain(inner);

    if (level === '1') {
      return `<h1 id="doc-title">${inner}</h1>`;
    }

    let baseId = slugify(text) || `section-${h2 + 1}`;
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    usedIds.add(id);

    if (level === '2') {
      h2 += 1;
      h3 = 0;
      const num = String(h2).padStart(2, '0');
      toc.push({ level: 2, num, text, id });
      const label = numbered ? `<span class="sec-no">§ ${num}</span>` : '';
      return `<h2 id="${id}" class="toc-anchor">${label}${inner}</h2>`;
    }

    h3 += 1;
    const num = `${h2}.${h3}`;
    toc.push({ level: 3, num, text, id });
    const label = numbered ? `<span class="sec-no">${num}</span>` : '';
    return `<h3 id="${id}" class="toc-anchor">${label}${inner}</h3>`;
  });

  return { html, toc };
}
