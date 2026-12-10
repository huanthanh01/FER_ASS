const http = require('http');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createTestApp } = require('../BadmintonShop-BE/tests/testApp');
const Product = require('../BadmintonShop-BE/models/Product');

const PORT = process.env.PORT || 5000;

async function start() {
  const mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Seed products from the backend seed JSON without touching the dev database
  const seedPath = path.join(__dirname, '..', 'BadmintonShop-BE', 'badmintonshop.products.json');
  if (fs.existsSync(seedPath)) {
    const raw = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));
    const docs = raw.map((item) => {
      const copy = { ...item };
      if (copy._id && copy._id.$oid) {
        copy._id = new mongoose.Types.ObjectId(copy._id.$oid);
      }
      delete copy.createdAt;
      delete copy.updatedAt;
      delete copy.__v;
      return copy;
    });
    await Product.insertMany(docs);
  }

  const app = createTestApp();
  const server = http.createServer(app);

  server.listen(PORT, () => {
    console.log(`[E2E Test Server] Listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
    await mongoServer.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[E2E Test Server] Failed to start:', err);
  process.exit(1);
});
