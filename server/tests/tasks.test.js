const request = require('supertest');
const app = require('../app');
const Task = require('../models/Task');
const { registerUser, authed, createTask } = require('./helpers');

let token;

beforeEach(async () => {
  ({ token } = await registerUser());
});
describe('POST /api/tasks', () => {
  it('creates a task with default values', async () => {
    const res = await createTask(token, { title: 'Buy milk' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Buy milk',
      status: 'pending',
      priority: 'MEDIUM',
      tags: [],
    });
  });
  it('requires a title', async () => {
    const res = await createTask(token, { priority: 'HIGH' });
    expect(res.status).toBe(400);
  });
  it('rejects an invalid priority', async () => {
    const res = await createTask(token, { title: 'X', priority: 'URGENT' });
    expect(res.status).toBe(400);
  });
  it('lowercases tags and removes duplicates', async () => {
    const res = await createTask(token, { title: 'Tagged', tags: ['Work', 'work', 'urgent'] });
    expect(res.status).toBe(201);
    expect(res.body.tags).toEqual(['work', 'urgent']);
  });
  it('rejects more than 5 tags', async () => {
    const res = await createTask(token, {
      title: 'Too many',
      tags: ['a', 'b', 'c', 'd', 'e', 'f'],
    });
    expect(res.status).toBe(400);
  });
  it('always assigns the task to the authenticated user', async () => {
    const other = await registerUser({ email: 'other@example.com' });
    const res = await createTask(token, { title: 'Mine', user: other.user._id });

    expect(res.status).toBe(201);
    expect(res.body.user).not.toBe(other.user._id);
  });
});
describe('GET /api/tasks', () => {
  beforeEach(async () => {
    await createTask(token, { title: 'Write report', status: 'pending', tags: ['work'] });
    await createTask(token, { title: 'Buy groceries', status: 'completed', tags: ['home'] });
    await createTask(token, {
      title: 'Plan trip',
      description: 'Check train tickets',
      status: 'in-progress',
      tags: ['home', 'travel'],
    });
  });

  const get = (query = '') => request(app).get(`/api/tasks${query}`).set(authed(token));

  it('returns data with pagination info', async () => {
    const res = await get();
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.pagination).toMatchObject({ page: 1, total: 3, pages: 1 });
  });
  it('filters by status', async () => {
    const res = await get('?status=completed');
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Buy groceries');
  });
  it('filters by tag', async () => {
    const res = await get('?tag=home');
    expect(res.body.data).toHaveLength(2);
  });
  it('searches in title and description, case-insensitively', async () => {
    const byTitle = await get('?search=REPORT');
    const byDescription = await get('?search=train');
    expect(byTitle.body.data).toHaveLength(1);
    expect(byDescription.body.data).toHaveLength(1);
  });
  it('treats regex characters in search as plain text', async () => {
    const res = await get('?search=' + encodeURIComponent('(.*'));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });
  it('ignores NoSQL operators passed in the query string', async () => {
    const res = await get('?search[$ne]=x');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
  });
  it('paginates the results', async () => {
    for (let i = 0; i < 9; i++) await createTask(token, { title: `Extra ${i}` });
    const page3 = await get('?limit=5&page=3');
    expect(page3.body.data).toHaveLength(2);
    expect(page3.body.pagination).toMatchObject({ page: 3, limit: 5, total: 12, pages: 3 });
  });
  it('caps the page size at 50', async () => {
    const res = await get('?limit=1000');
    expect(res.body.pagination.limit).toBe(50);
  });
});

describe('GET /api/tasks/stats and /api/tasks/tags', () => {
  it('returns counters by status', async () => {
    await createTask(token, { title: 'A', status: 'pending' });
    await createTask(token, { title: 'B', status: 'completed' });
    await createTask(token, { title: 'C', status: 'completed' });
    const res = await request(app).get('/api/tasks/stats').set(authed(token));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 3, pending: 1, 'in-progress': 0, completed: 2 });
  });
  it('returns tags sorted by popularity', async () => {
    await createTask(token, { title: 'A', tags: ['home', 'work'] });
    await createTask(token, { title: 'B', tags: ['home'] });
    const res = await request(app).get('/api/tasks/tags').set(authed(token));
    expect(res.body).toEqual([
      { tag: 'home', count: 2 },
      { tag: 'work', count: 1 },
    ]);
  });
});
describe('PUT /api/tasks/:id', () => {
  it('updates allowed fields', async () => {
    const { body: task } = await createTask(token, { title: 'Old' });
    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(authed(token))
      .send({ title: 'New', status: 'in-progress', priority: 'HIGH' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'New', status: 'in-progress', priority: 'HIGH' });
  });
  it('clears the due date when null is sent', async () => {
    const { body: task } = await createTask(token, { title: 'Dated', dueDate: '2026-12-31' });
    expect(task.dueDate).toBeTruthy();
    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(authed(token))
      .send({ dueDate: null });

    expect(res.status).toBe(200);
    expect(res.body.dueDate).toBeNull();
  });
  it('cannot reassign the task to another user', async () => {
    const other = await registerUser({ email: 'other@example.com' });
    const { body: task } = await createTask(token, { title: 'Mine' });
    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(authed(token))
      .send({ title: 'Renamed', user: other.user._id });
    expect(res.status).toBe(200);
    expect(res.body.user).toBe(task.user);
  });
  it('rejects an invalid status', async () => {
    const { body: task } = await createTask(token, { title: 'X' });
    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(authed(token))
      .send({ status: 'done' });

    expect(res.status).toBe(400);
  });
  it('returns 404 for a malformed id', async () => {
    const res = await request(app)
      .put('/api/tasks/not-an-id')
      .set(authed(token))
      .send({ title: 'X' });
    expect(res.status).toBe(404);
  });
});
describe('access control between users', () => {
  let otherToken;
  let task;
  beforeEach(async () => {
    ({ token: otherToken } = await registerUser({ email: 'other@example.com' }));
    ({ body: task } = await createTask(token, { title: 'Private task' }));
  });
  it("does not list another user's tasks", async () => {
    const res = await request(app).get('/api/tasks').set(authed(otherToken));
    expect(res.body.data).toHaveLength(0);
    expect(res.body.pagination.total).toBe(0);
  });
  it("does not count another user's tasks in stats", async () => {
    const res = await request(app).get('/api/tasks/stats').set(authed(otherToken));
    expect(res.body.total).toBe(0);
  });
  it("forbids editing another user's task", async () => {
    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set(authed(otherToken))
      .send({ title: 'Hacked' });
    expect(res.status).toBe(403);
    expect((await Task.findById(task._id)).title).toBe('Private task');
  });
  it("forbids deleting another user's task", async () => {
    const res = await request(app).delete(`/api/tasks/${task._id}`).set(authed(otherToken));
    expect(res.status).toBe(403);
    expect(await Task.findById(task._id)).not.toBeNull();
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes the task', async () => {
    const { body: task } = await createTask(token, { title: 'Temp' });
    const res = await request(app).delete(`/api/tasks/${task._id}`).set(authed(token));
    expect(res.status).toBe(200);
    expect(await Task.findById(task._id)).toBeNull();
  });
  it('returns 404 for a non-existing task', async () => {
    const res = await request(app).delete('/api/tasks/64b7f0c2a1b2c3d4e5f60718').set(authed(token));
    expect(res.status).toBe(404);
  });
});
