import DOMPurify from 'dompurify';

// Content written in the dashboard's visual editor is stored as HTML. Before it
// is shown on the public site it goes through this allowlist: only formatting
// tags survive, links must be http(s)/mailto/tel/relative, images must be
// https or site-relative, and inline styles are reduced to text colour and
// alignment. Scripts, event handlers, iframes, forms etc. are removed.

const ALLOWED_TAGS = [
  'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'strong', 'b', 'em', 'i', 'u', 's', 'del', 'span', 'code', 'pre',
  'a', 'ul', 'ol', 'li', 'blockquote', 'hr', 'img',
];
const ALLOWED_ATTR = ['href', 'target', 'rel', 'src', 'alt', 'title', 'style', 'start', 'loading'];
const SAFE_URL = /^(?:https?:|mailto:|tel:|\/(?!\/)|#)/i;
const SAFE_IMAGE_URL = /^(?:https:\/\/|\/(?!\/))/i;
const SAFE_COLOR = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(?:,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i;
const SAFE_ALIGN = /^(?:left|center|right|justify)$/i;

function filterStyle(style: string): string {
  const kept: string[] = [];
  for (const declaration of style.split(';')) {
    const index = declaration.indexOf(':');
    if (index === -1) continue;
    const property = declaration.slice(0, index).trim().toLowerCase();
    const value = declaration.slice(index + 1).trim();
    if (property === 'color' && SAFE_COLOR.test(value)) kept.push(`color: ${value}`);
    if (property === 'text-align' && SAFE_ALIGN.test(value)) kept.push(`text-align: ${value.toLowerCase()}`);
  }
  return kept.join('; ');
}

let hooksInstalled = false;
function installHooks() {
  if (hooksInstalled) return;
  hooksInstalled = true;

  DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
    if (data.attrName === 'style') {
      const filtered = filterStyle(data.attrValue);
      if (filtered) {
        data.attrValue = filtered;
      } else {
        data.keepAttr = false;
      }
    }
  });

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const href = node.getAttribute('href') ?? '';
      if (!SAFE_URL.test(href.trim())) {
        node.removeAttribute('href');
      }
      if (node.getAttribute('target') === '_blank') {
        node.setAttribute('rel', 'noopener noreferrer');
      } else {
        node.removeAttribute('target');
        node.removeAttribute('rel');
      }
    }
    if (node.tagName === 'IMG') {
      const src = node.getAttribute('src') ?? '';
      if (!SAFE_IMAGE_URL.test(src.trim())) {
        node.remove();
        return;
      }
      node.setAttribute('loading', 'lazy');
    }
  });
}

export function sanitizeRichHtml(html: string): string {
  installHooks();
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    // Leave DOMPurify's own URI check on (it blocks javascript:, data: etc.).
    // A custom ALLOWED_URI_REGEXP would also be applied to plain attributes such
    // as target, alt and title and strip them; the stricter link and image rules
    // are enforced in the afterSanitizeAttributes hook above instead.
  });
}

/** True when stored content is HTML from the visual editor (older content may be plain text). */
export function isHtmlContent(content: string): boolean {
  return /^\s*</.test(content);
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Turns plain text into paragraphs: blank lines separate paragraphs, single newlines become line breaks. */
export function plainTextToHtml(text: string): string {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

/** Safe HTML for any stored content, whether it is editor HTML or older plain text. */
export function contentToSafeHtml(content: string): string {
  return isHtmlContent(content) ? sanitizeRichHtml(content) : plainTextToHtml(content);
}
