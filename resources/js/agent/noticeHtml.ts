const ALLOWED: Record<string, string> = {
  p: 'p',
  div: 'p',
  br: 'br',
  b: 'strong',
  strong: 'strong',
  i: 'em',
  em: 'em',
  u: 'u',
  s: 's',
  strike: 's',
  del: 's',
  ul: 'ul',
  ol: 'ol',
  li: 'li',
  a: 'a',
};

const DROP = new Set(['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta']);

export function hasNoticeHtml(input: string): boolean {
  return /<\/?[a-z][a-z0-9]*\b/i.test(input);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeNoticeHtml(input: string): string {
  if (!hasNoticeHtml(input)) return input;
  const doc = new DOMParser().parseFromString(input, 'text/html');
  const out = document.createElement('div');
  doc.body.childNodes.forEach((node) => cleanNode(node, out));
  return out.innerHTML;
}

function cleanNode(node: Node, parent: HTMLElement): void {
  if (node.nodeType === Node.TEXT_NODE) {
    parent.appendChild(document.createTextNode(node.textContent ?? ''));
    return;
  }
  if (!(node instanceof HTMLElement)) return;

  const tag = node.tagName.toLowerCase();
  if (DROP.has(tag)) return;

  const mapped = ALLOWED[tag];
  if (!mapped) {
    node.childNodes.forEach((child) => cleanNode(child, parent));
    return;
  }
  if (mapped === 'br') {
    parent.appendChild(document.createElement('br'));
    return;
  }
  if (mapped === 'a') {
    const href = node.getAttribute('href')?.trim() ?? '';
    if (!isHttpUrl(href)) {
      node.childNodes.forEach((child) => cleanNode(child, parent));
      return;
    }
    const link = document.createElement('a');
    link.setAttribute('href', href);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    node.childNodes.forEach((child) => cleanNode(child, link));
    parent.appendChild(link);
    return;
  }

  const element = document.createElement(mapped);
  node.childNodes.forEach((child) => cleanNode(child, element));
  parent.appendChild(element);
}

function isHttpUrl(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Save plain text when the agent didn't apply formatting. */
export function editorValue(html: string): string {
  const clean = sanitizeNoticeHtml(html);
  if (!/<(strong|em|u|s|ul|ol|li|a)\b/i.test(clean)) {
    return decodeEntities(
      clean
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/\n{3,}/g, '\n\n'),
    ).trim();
  }
  return clean;
}

function decodeEntities(text: string): string {
  const el = document.createElement('textarea');
  el.innerHTML = text;
  return el.value;
}

export function noticeBodyHtml(body: string): string {
  if (!hasNoticeHtml(body)) {
    return `<p>${escapeHtml(body)}</p>`;
  }
  return `<div class="nb-rich">${sanitizeNoticeHtml(body)}</div>`;
}
