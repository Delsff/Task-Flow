const request = require('supertest');
const app = require('../app');

const defaultUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'secret123',
};

async function registerUser(overrides = {}) {
  const payload = { ...defaultUser, ...overrides };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { token: res.body.token, user: res.body, payload, res };
}

const authed = (token) => ({ Authorization: `Bearer ${token}` });

const createTask = (token, body) => request(app).post('/api/tasks').set(authed(token)).send(body);

module.exports = { defaultUser, registerUser, authed, createTask };
