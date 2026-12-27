// Convert composer plain text ↔ the sanitized HTML the backend stores.
// The server re-sanitizes everything, so this is only about preserving line breaks.

const escapeHtml = (s = '') =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Plain text → simple <p>/<br> HTML.
export function textToHtml(text = '') {
  const trimmed = text.replace(/\r\n/g, '\n').trim();
  if (!trimmed) return '';
  return trimmed
    .split(/\n{2,}/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

// Stored HTML → editable plain text (for the edit composer).
export function htmlToText(html = '') {
  return html
    .replace(/<br\s*\/?>(?!$)/gi, '\n')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<\/?p[^>]*>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}
