const sanitizeHtml = require('sanitize-html');

// Allowed rich-text formatting for post/comment bodies. Deliberately narrow:
// enough for expressive writing, nothing that enables scripts, styles, or layout abuse.
const RICH_OPTIONS = {
  allowedTags: ['b', 'strong', 'i', 'em', 'u', 's', 'br', 'p', 'blockquote', 'ul', 'ol', 'li', 'a', 'span'],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    span: [], // strip everything; span kept only so pasted text doesn't lose spacing
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  // Force safe link behaviour and drop javascript: / data: URLs.
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer nofollow' }),
  },
  disallowedTagsMode: 'discard',
  enforceHtmlBoundary: true,
};

// Rich content (post body / comment body). Returns XSS-safe HTML.
const sanitizeRich = (input = '') => {
  if (typeof input !== 'string') return '';
  return sanitizeHtml(input, RICH_OPTIONS).trim();
};

// Plain text (titles, resolution notes, report details). Strips ALL markup.
const sanitizePlain = (input = '') => {
  if (typeof input !== 'string') return '';
  return sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }).trim();
};

// True when, after stripping tags/whitespace, nothing meaningful remains.
const isEmptyContent = (html = '') =>
  sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s|&nbsp;/g, '').length === 0;

module.exports = { sanitizeRich, sanitizePlain, isEmptyContent, RICH_OPTIONS };
