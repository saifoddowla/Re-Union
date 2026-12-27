/* eslint-disable no-console */
// Starts a real MongoDB locally with NO system install, via mongodb-memory-server.
// Data persists under backend/.localdb so seeded records survive restarts.
// Binds to 127.0.0.1:27017 so the normal MONGO_URI in .env just works.
const path = require('path');
const fs = require('fs');
const { MongoMemoryServer } = require('mongodb-memory-server');

const DB_PATH = path.resolve(__dirname, '../.localdb');
if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH, { recursive: true });

(async () => {
  console.log('• Starting local MongoDB (mongodb-memory-server)…');
  const mongo = await MongoMemoryServer.create({
    instance: { port: 27017, dbName: 'biahs_reunion', dbPath: DB_PATH, storageEngine: 'wiredTiger' },
  });
  console.log(`✓ Local MongoDB ready at ${mongo.getUri()}`);
  console.log('  Keep this terminal open. Press Ctrl+C to stop.\n');

  const stop = async () => {
    console.log('\n• Stopping local MongoDB…');
    await mongo.stop();
    process.exit(0);
  };
  ['SIGINT', 'SIGTERM'].forEach((s) => process.on(s, stop));
})().catch((err) => {
  console.error('Failed to start local MongoDB:', err);
  process.exit(1);
});
