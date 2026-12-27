// In-memory Server-Sent Events hub: maps userId → open response streams.
// Single-process only (the backend runs as one container); if this is ever
// horizontally scaled, swap the internals for Redis pub/sub — the public API
// (addClient / publish) can stay the same.
const clients = new Map(); // userId(string) → Set<res>

const addClient = (userId, res) => {
  const key = String(userId);
  if (!clients.has(key)) clients.set(key, new Set());
  clients.get(key).add(res);
  return () => removeClient(userId, res);
};

const removeClient = (userId, res) => {
  const key = String(userId);
  const set = clients.get(key);
  if (!set) return;
  set.delete(res);
  if (set.size === 0) clients.delete(key);
};

// Push an event to every open stream for a user. Returns how many streams got it.
// Never throws — a dead socket is dropped silently.
const publish = (userId, event, data) => {
  const set = clients.get(String(userId));
  if (!set || set.size === 0) return 0;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  let delivered = 0;
  for (const res of set) {
    try {
      res.write(payload);
      delivered += 1;
    } catch (_) {
      set.delete(res);
    }
  }
  return delivered;
};

const isOnline = (userId) => {
  const set = clients.get(String(userId));
  return !!(set && set.size);
};

const stats = () => ({ users: clients.size, streams: [...clients.values()].reduce((a, s) => a + s.size, 0) });

module.exports = { addClient, removeClient, publish, isOnline, stats };
