const mongoose = require('mongoose');

// Keyset (cursor) pagination helpers. We paginate on a compound key of
// (sortField, _id) so ordering stays stable even when many docs share a value.
// A cursor is an opaque base64url string; clients treat it as a black box.
// The sort field is configurable (createdAt, publishedAt, rankingScore, ...).

const typeTag = (v) => {
  if (v instanceof Date) return 'd';
  if (typeof v === 'number') return 'n';
  return 's';
};

// Build an opaque cursor from a document's sort key + _id.
const encodeCursor = (doc, field = 'createdAt') => {
  if (!doc) return null;
  const raw = doc[field];
  const t = typeTag(raw);
  const v = raw instanceof Date ? raw.toISOString() : raw;
  const payload = JSON.stringify({ f: field, t, v, i: String(doc._id) });
  return Buffer.from(payload, 'utf8').toString('base64url');
};

// Decode a cursor back to { field, value, id }. Returns null if invalid.
const decodeCursor = (cursor) => {
  if (!cursor || typeof cursor !== 'string') return null;
  try {
    const { f, t, v, i } = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!f || !i || !mongoose.isValidObjectId(i)) return null;
    if (typeof f !== 'string' || /[$.]/.test(f)) return null; // no operator/field injection
    let value;
    if (t === 'd') {
      value = new Date(v);
      if (Number.isNaN(value.getTime())) return null;
    } else if (t === 'n') {
      value = Number(v);
      if (Number.isNaN(value)) return null;
    } else {
      value = String(v);
    }
    return { field: f, value, id: new mongoose.Types.ObjectId(i) };
  } catch (_) {
    return null;
  }
};

// Mongo filter fragment for "past this cursor" in a given direction.
//   direction -1 (default) → newest-first feeds: strictly older than the cursor
//   direction +1           → oldest-first lists: strictly newer than the cursor
// Merge into your query: { ...baseFilter, ...cursorFilter(decoded) }.
const cursorFilter = (decoded, direction = -1) => {
  if (!decoded) return {};
  const op = direction < 0 ? '$lt' : '$gt';
  return {
    $or: [
      { [decoded.field]: { [op]: decoded.value } },
      { [decoded.field]: decoded.value, _id: { [op]: decoded.id } },
    ],
  };
};

// Given docs fetched with limit+1, split into the page and the nextCursor.
const buildPage = (docs, limit, field = 'createdAt') => {
  const hasMore = docs.length > limit;
  const items = hasMore ? docs.slice(0, limit) : docs;
  const nextCursor = hasMore ? encodeCursor(items[items.length - 1], field) : null;
  return { items, nextCursor, hasMore };
};

module.exports = { encodeCursor, decodeCursor, cursorFilter, buildPage };
