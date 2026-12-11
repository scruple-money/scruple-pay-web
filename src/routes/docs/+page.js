import docsMd from '$lib/content/docs.md?raw';
import { parseDoc } from '$lib/markdown.js';

export function load() {
  return parseDoc(docsMd, { numbered: true, dropTitle: true });
}
