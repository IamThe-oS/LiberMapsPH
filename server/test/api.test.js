const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../app');

const app = createApp({ useMemorySession: true });

test('GET /api/v1/health returns 200 ok', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('GET /api/v1/auth/me returns null user when signed out', async () => {
  const res = await request(app).get('/api/v1/auth/me');
  assert.equal(res.status, 200);
  assert.equal(res.body.user, null);
});

test('POST /api/v1/libraries rejects unauthenticated requests with 401', async () => {
  const res = await request(app).post('/api/v1/libraries').send({
    name: 'Test Library',
    type: 'Public',
    location: 'Manila',
    description: 'Should fail without auth cookie.',
  });
  assert.equal(res.status, 401);
});

test('GET /api/v1/libraries/:id rejects invalid ObjectId with 404', async () => {
  const res = await request(app).get('/api/v1/libraries/not-a-valid-id');
  assert.equal(res.status, 404);
});
