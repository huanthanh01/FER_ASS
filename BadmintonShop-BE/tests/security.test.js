const request = require('supertest');
const { app } = require('./testApp');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./dbHelper');
const Product = require('../models/Product');

describe('Security Regression Tests (Lab 07)', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  it('does not log plaintext passwords during login attempts', async () => {
    const secretPassword = 'SuperSecretPassword!987';
    await request(app).post('/api/auth/register').send({
      fullname: 'Log Audit User',
      email: 'logaudit@example.com',
      username: 'logaudit',
      password: secretPassword,
    });

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const res = await request(app).post('/api/auth/login').send({
        username: 'logaudit',
        password: secretPassword,
      });

      expect(res.status).toBe(200);
      const loggedOutput = logSpy.mock.calls.flat().join(' ');
      expect(loggedOutput).not.toContain(secretPassword);
    } finally {
      logSpy.mockRestore();
    }
  });

  it('rejects NoSQL operator injection payloads in login and register', async () => {
    await request(app).post('/api/auth/register').send({
      fullname: 'Legit User',
      email: 'legit@example.com',
      username: 'legituser',
      password: 'password123',
    });

    const loginInjection = await request(app).post('/api/auth/login').send({
      username: { $ne: null },
      password: 'password123',
    });
    expect(loginInjection.status).toBe(400);
    expect(loginInjection.body.success).toBe(false);

    const registerInjection = await request(app).post('/api/auth/register').send({
      fullname: 'Attacker',
      email: 'attacker@example.com',
      username: { $gt: '' },
      password: 'password123',
    });
    expect(registerInjection.status).toBe(400);
    expect(registerInjection.body.success).toBe(false);
  });

  it('escapes regex metacharacters in product search to prevent regex injection / ReDoS', async () => {
    await Product.create({
      brand: 'Yonex',
      name: 'Astrox 100 ZZ',
      description: 'Pro attacking racket',
      price: 229,
      images: ['https://example.com/100zz.webp'],
      category: 'RACKET',
      stock: 10,
    });

    // Regex metacharacters like ".*" would match all products if unescaped
    const wildcardRes = await request(app).get('/api/products?search=.*');
    expect(wildcardRes.status).toBe(200);
    expect(wildcardRes.body.products).toHaveLength(0);

    // Malformed regex syntax like "(" would crash MongoDB $regex if unescaped
    const malformedRes = await request(app).get('/api/products?search=(');
    expect(malformedRes.status).toBe(200);
    expect(malformedRes.body.products).toHaveLength(0);
  });
});
