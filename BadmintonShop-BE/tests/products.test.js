const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('./testApp');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./dbHelper');
const Product = require('../models/Product');

const sampleProducts = [
  {
    brand: 'Yonex',
    name: 'Astrox 100 ZZ Kurenai',
    description: 'Flagship attacking racket for explosive power.',
    price: 229,
    images: ['https://example.com/astrox100zz.webp'],
    isFeatured: true,
    stock: 15,
    category: 'RACKET',
    weight: '3U (Avg. 88g)',
    stiffness: 'Extra Stiff',
    balance: 'Head Heavy',
  },
  {
    brand: 'Victor',
    name: 'Thruster K CNY 2025',
    description: 'Balanced power racket for intermediate players.',
    price: 180,
    images: ['https://example.com/thrusterk.webp'],
    isFeatured: false,
    stock: 20,
    category: 'RACKET',
    weight: '4U (Avg. 83g)',
    stiffness: 'Medium',
    balance: 'Head Heavy',
  },
  {
    brand: 'Li-Ning',
    name: 'Lining AYZW007-3',
    description: 'Lightweight non-marking badminton shoes.',
    price: 144,
    images: ['https://example.com/shoes.webp'],
    isFeatured: false,
    stock: 10,
    category: 'SHOES',
  },
];

describe('Products API (/api/products)', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    await Product.insertMany(sampleProducts);
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  it('GET /api/products returns paginated products and metadata', async () => {
    const res = await request(app).get('/api/products?page=1&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.products).toHaveLength(2);
    expect(res.body.totalProducts).toBe(3);
    expect(res.body.totalPages).toBe(2);
    expect(res.body.currentPage).toBe(1);
  });

  it('GET /api/products?category=RACKET filters strictly by category', async () => {
    const res = await request(app).get('/api/products?category=RACKET');

    expect(res.status).toBe(200);
    expect(res.body.products).toHaveLength(2);
    expect(res.body.products.every((p) => p.category === 'RACKET')).toBe(true);
  });

  it('GET /api/products?search=astrox performs case-insensitive search', async () => {
    const res = await request(app).get('/api/products?search=astrox');

    expect(res.status).toBe(200);
    expect(res.body.products).toHaveLength(1);
    expect(res.body.products[0].name).toBe('Astrox 100 ZZ Kurenai');
  });

  it('GET /api/products?sortOrder=asc sorts products by price ascending', async () => {
    const res = await request(app).get('/api/products?sortOrder=asc');

    expect(res.status).toBe(200);
    const prices = res.body.products.map((p) => p.price);
    expect(prices).toEqual([144, 180, 229]);
  });

  it('GET /api/products/:id returns 404 for a non-existent product ID', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/products/${missingId}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/not found/i);
  });

  it('POST /api/products creates a product and DELETE /api/products/:id removes it', async () => {
    const createRes = await request(app).post('/api/products').send({
      brand: 'Yonex',
      name: 'Nanoflare 800 Pro',
      description: 'Fast head-light racket for quick drives.',
      price: 210,
      images: ['https://example.com/nf800.webp'],
      category: 'RACKET',
      stock: 12,
      balance: 'Head Light',
      stiffness: 'Extra Stiff',
      weight: '4U (Avg. 83g)',
    });

    expect(createRes.status).toBe(200);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.product).toMatchObject({
      _id: expect.any(String),
      name: 'Nanoflare 800 Pro',
      price: 210,
    });

    const createdId = createRes.body.product._id;
    const deleteRes = await request(app).delete(`/api/products/${createdId}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    const checkRes = await request(app).get(`/api/products/${createdId}`);
    expect(checkRes.status).toBe(404);
  });

  it('PUT /api/products/:id returns 404 when updating a non-existent product', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/products/${missingId}`)
      .send({ price: 199 });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/products/:id/reviews returns 401 when userId is missing', async () => {
    const product = await Product.findOne({ name: 'Astrox 100 ZZ Kurenai' });
    const res = await request(app)
      .post(`/api/products/${product._id}/reviews`)
      .send({ rating: 5, comment: 'Great racket!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/unauthorized/i);
  });
});
