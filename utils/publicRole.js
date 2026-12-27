// The hidden owner must never reveal itself. Anywhere a user's role is exposed to
// another person (public feed authors, comment authors, moderation queue, audit
// actors), present the owner as a plain `admin` so its secret role never leaks.
const maskRole = (role) => (role === 'owner' ? 'admin' : role);

// Mutate a populated user-like object in place so its `role` is masked. Safe to
// call with null/undefined or a plain ObjectId (no `role` field → no-op).
const maskUserRole = (obj) => {
  if (obj && typeof obj === 'object' && obj.role === 'owner') obj.role = 'admin';
  return obj;
};

module.exports = { maskRole, maskUserRole };
