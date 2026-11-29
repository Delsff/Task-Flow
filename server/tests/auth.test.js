const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { defaultUser, registerUser, authed } = require('./helpers');

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without the password', async () => {
    const res = await request(app).post('/api/auth/register').send(defaultUser);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: defaultUser.name, email: defaultUser.email });
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.password).toBeUndefined();
  });

  it('stores a bcrypt hash instead of the plain password', async () => {
    await registerUser();
    const user = await User.findOne({ email: defaultUser.email });
    expect(user.password).not.toBe(defaultUser.password);
    expect(user.password).toMatch(/^\$2[aby]\$/);
  });

  it('normalizes the email to lowercase', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...defaultUser, email: 'Test@Example.COM' });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe('test@example.com');
  });

  it('rejects a duplicate email regardless of case', async () => {
    await registerUser();
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...defaultUser, email: 'TEST@EXAMPLE.COM' });
    expect(res.status).toBe(400);
  });

  it.each([
    ['an invalid email', { email: 'not-an-email' }],
    ['a short password', { password: '123' }],
    ['a short name', { name: 'A' }],
    ['missing fields', { name: undefined, email: undefined, password: undefined }],
  ])('rejects %s', async (_label, override) => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...defaultUser, ...override });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{ "name": ');
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await registerUser();
  });
  it('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: defaultUser.email, password: defaultUser.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('is case-insensitive for the email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'TEST@example.com', password: defaultUser.password });
    expect(res.status).toBe(200);
  });
  it('rejects a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: defaultUser.email, password: 'wrong-password' });
    expect(res.status).toBe(401);
  });
  it('rejects an unknown email with the same message as a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'whatever1' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });
});
describe('protect middleware', () => {
  it('returns 401 when there is no token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });
  it('returns 401 for a garbage token', async () => {
    const res = await request(app).get('/api/tasks').set(authed('not.a.token'));
    expect(res.status).toBe(401);
  });
  it('returns 401 for a valid token of a deleted user', async () => {
    const { token, user } = await registerUser();
    await User.findByIdAndDelete(user._id);
    const res = await request(app).get('/api/tasks').set(authed(token));
    expect(res.status).toBe(401);
  });
});
describe('PUT /api/auth/profile', () => {
  it('updates the name', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .put('/api/auth/profile')
      .set(authed(token))
      .send({ name: 'New Name' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('New Name');
  });
  it('ignores attempts to change the email', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .put('/api/auth/profile')
      .set(authed(token))
      .send({ name: 'New Name', email: 'hacker@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(defaultUser.email);
  });
  it('rejects a too short name', async () => {
    const { token } = await registerUser();
    const res = await request(app).put('/api/auth/profile').set(authed(token)).send({ name: 'A' });
    expect(res.status).toBe(400);
  });
});
describe('PUT /api/auth/password', () => {
  const change = (token, body) =>
    request(app).put('/api/auth/password').set(authed(token)).send(body);
  it('rejects a wrong current password', async () => {
    const { token } = await registerUser();
    const res = await change(token, { currentPassword: 'nope-nope', newPassword: 'brand-new-1' });
    expect(res.status).toBe(400);
  });
  it('rejects a new password equal to the current one', async () => {
    const { token } = await registerUser();
    const res = await change(token, {
      currentPassword: defaultUser.password,
      newPassword: defaultUser.password,
    });
    expect(res.status).toBe(400);
  });
  it('changes the password: new one works, old one does not', async () => {
    const { token } = await registerUser();
    const res = await change(token, {
      currentPassword: defaultUser.password,
      newPassword: 'brand-new-1',
    });
    expect(res.status).toBe(200);
    const oldLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: defaultUser.email, password: defaultUser.password });
    const newLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: defaultUser.email, password: 'brand-new-1' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });
});
