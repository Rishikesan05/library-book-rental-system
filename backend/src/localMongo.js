const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const dataDir = path.resolve(__dirname, '../.mongodb-data');
fs.mkdirSync(dataDir, { recursive: true });

let mongod = null;

async function startLocalMongo() {
  mongod = await MongoMemoryServer.create({
    instance: {
      ip: '127.0.0.1',
      port: 27017,
      dbName: 'library_book_rental',
      dbPath: dataDir,
      storageEngine: 'wiredTiger',
    },
  });

  const uri = mongod.getUri();
  console.log(`Local MongoDB running at ${uri} (data dir: ${dataDir})`);
}

const shutdown = async () => {
  if (mongod) {
    console.log('Stopping local MongoDB...');
    await mongod.stop();
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startLocalMongo().catch((err) => {
  console.error('Failed to start local MongoDB:', err.message);
  process.exit(1);
});
