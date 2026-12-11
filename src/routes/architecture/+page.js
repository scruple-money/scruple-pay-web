import archMd from '$lib/content/architecture.md?raw';
import { parseDoc } from '$lib/markdown.js';

export function load() {
  return parseDoc(archMd, { numbered: false, dropTitle: true });
}
