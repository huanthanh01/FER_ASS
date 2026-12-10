const express = require('express');
const cors = require('cors');
const path = require('path');

/**
 * Builds an isolated Express app mounting the existing production routes
 * without calling listen() or connecting to the dev database.
 */
function createTestApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  app.use('/api/auth', require('../routes/auth'));
  app.use('/api/products', require('../routes/products'));
  app.use('/api/cart', require('../routes/cart'));
  app.use('/api/revenue', require('../routes/revenue'));
  app.use('/api/users', require('../routes/users'));
  app.use('/api/orders', require('../routes/orders'));
  app.use('/api/settings', require('../routes/settings'));
  app.use('/api/reports', require('../routes/report'));

  return app;
}

module.exports = { createTestApp, app: createTestApp() };
