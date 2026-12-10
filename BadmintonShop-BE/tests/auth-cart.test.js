const request = require('supertest');
const bcrypt = require('bcryptjs');
const { app } = require('./testApp');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./dbHelper');
const User = require('../models/User');
const Product = require('../models/Product');

describe('Auth & Cart API (/api/auth, /api/cart)', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  it('POST /api/auth/register rejects invalid email format with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullname: 'Test User',
      email: 'not-an-email',
      username: 'testuser',
      password: 'password123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/email/i);
  });

  it('POST /api/auth/register registers a customer and rejects duplicate username', async () => {
    const first = await request(app).post('/api/auth/register').send({
      fullname: 'Nguyen Van A',
      email: 'vana@example.com',
      username: 'vana',
      password: 'password123',
      phoneNumber: '0901234567',
    });

    expect(first.status).toBe(200);
    expect(first.body.success).toBe(true);
    expect(first.body.user).toMatchObject({
      username: 'vana',
      email: 'vana@example.com',
      role: 'customer',
    });

    const duplicate = await request(app).post('/api/auth/register').send({
      fullname: 'Another User',
      email: 'other@example.com',
      username: 'vana',
      password: 'password123',
    });

    expect(duplicate.status).toBe(400);
    expect(duplicate.body.error).toMatch(/username already exists/i);
  });

  it('POST /api/auth/login succeeds with valid credentials and rejects wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      fullname: 'Player One',
      email: 'player1@example.com',
      username: 'player1',
      password: 'secret123',
    });

    const okRes = await request(app).post('/api/auth/login').send({
      username: 'player1',
      password: 'secret123',
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.user.username).toBe('player1');

    const badRes = await request(app).post('/api/auth/login').send({
      username: 'player1',
      password: 'wrong-password',
    });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error).toMatch(/invalid/i);
  });

  it('POST /api/auth/login blocks admin accounts from customer shop portal with 403', async () => {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      fullname: 'Shop Admin',
      email: 'admin@example.com',
      username: 'shopadmin',
      password: hashedPassword,
      role: 'admin',
    });

    const res = await request(app).post('/api/auth/login').send({
      username: 'shopadmin',
      password: 'admin123',
    });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/admin/i);
  });

  it('POST /api/cart/add adds a product to cart and returns populated cart items', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullname: 'Cart Buyer',
      email: 'buyer@example.com',
      username: 'buyer1',
      password: 'password123',
    });
    const product = await Product.create({
      brand: 'Yonex',
      name: 'ArcSaber 11 Pro',
      description: 'Control racket',
      price: 235,
      images: ['https://example.com/arc11.webp'],
      category: 'RACKET',
      stock: 5,
    });

    const res = await request(app).post('/api/cart/add').send({
      userId: reg.body.user.id,
      productId: product._id.toString(),
      quantity: 2,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.cart.items).toHaveLength(1);
    expect(res.body.cart.items[0].quantity).toBe(2);
    expect(res.body.cart.items[0].product.name).toBe('ArcSaber 11 Pro');
  });

  it('POST /api/cart/add rejects quantity exceeding available stock with 400', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullname: 'Stock Tester',
      email: 'stock@example.com',
      username: 'stockuser',
      password: 'password123',
    });
    const product = await Product.create({
      brand: 'Victor',
      name: 'DriveX 9X',
      description: 'Limited stock racket',
      price: 195,
      images: ['https://example.com/dx9x.webp'],
      category: 'RACKET',
      stock: 2,
    });

    const res = await request(app).post('/api/cart/add').send({
      userId: reg.body.user.id,
      productId: product._id.toString(),
      quantity: 5,
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('2');
  });
});
