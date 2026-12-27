// Runs without a database: models are stubbed, so no test can touch real data.
process.env.JWT_SECRET = 'test-secret';
const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('./server');
const ai = require('./config/ai');
const User = require('./models/User');
const Candidate = require('./models/Candidate');
const Job = require('./models/Job');
const Application = require('./models/Application');

let server, base;
before(() => new Promise((resolve) => {
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; resolve(); });
}));
after(() => server.close());

const token = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, 'test-secret');
const post = (path, body) => fetch(base + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  body: JSON.stringify(body)
});

test('nobody can register as admin', async () => {
  const res = await post('/api/auth/register', { name: 'A', email: 'a@b.co', password: 'secret1', role: 'admin' });
  assert.equal(res.status, 400);
});

test('login looks up the same address that register stores', async () => {
  const find = mock.method(User, 'findOne', async () => null);
  const exists = mock.method(User, 'exists', async () => ({ _id: 1 }));
  await post('/api/auth/login', { email: 'John.Doe@gmail.com', password: 'secret1' });
  await post('/api/auth/register', { name: 'J', email: 'John.Doe@gmail.com', password: 'secret1' });
  assert.deepEqual(find.mock.calls[0].arguments, exists.mock.calls[0].arguments);
});

test('login rejects a query object in place of an email', async () => {
  assert.equal((await post('/api/auth/login', { email: { $gt: '' }, password: 'x' })).status, 400);
});

test('stored resumes need a token', async () => {
  assert.equal((await fetch(base + '/uploads/resumes/x.pdf')).status, 401);
});

test('search text is escaped before it reaches $regex', async () => {
  const find = mock.method(Candidate, 'find', () => ({ select: () => ({ sort: async () => [] }) }));
  await fetch(base + '/api/candidates?search=' + encodeURIComponent('(a+)+'), { headers: { Authorization: `Bearer ${token}` } });
  assert.equal(find.mock.calls[0].arguments[0].$or[0].firstName.$regex, '\\(a\\+\\)\\+');
});

test('application score comes from the matcher, not from the client', async () => {
  const candidate = new Candidate({ firstName: 'A', lastName: 'B', email: 'a@b.co', resumeText: 'node' });
  const job = new Job({ title: 'Dev', department: 'Eng', description: 'd', requirements: 'r' });
  mock.method(Candidate, 'findById', async () => candidate);
  mock.method(Job, 'findById', async () => job);
  mock.method(Application, 'exists', async () => null);
  mock.method(ai, 'post', async () => ({ data: { match_score: 31.5 } }));
  const create = mock.method(Application, 'create', async (doc) => ({ ...doc, populate: async () => {} }));

  const res = await post('/api/applications', { candidate: candidate.id, job: job.id, matchScore: 100 });
  assert.equal(res.status, 201);
  assert.equal(create.mock.calls[0].arguments[0].matchScore, 31.5);
});
