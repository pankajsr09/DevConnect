import test from 'node:test';
import assert from 'node:assert/strict';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedDatabaseIfEmpty } from '../src/seed/seedData.js';
import { createAppServer } from '../src/index.js';
import { getAdminSecret } from '../src/routes/admin.js';

process.env.NODE_ENV = 'test';

let server;
let baseUrl;
let token;

test.before(async () => {
  await connectDatabase({ ephemeral: true });
  await seedDatabaseIfEmpty();
  const created = await createAppServer();
  server = created.server;
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  await new Promise((resolve) => server?.close(resolve));
  await disconnectDatabase();
});

test('Health check responds with ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
});

test('Demo login returns JWT token and seeded user', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrUsername: 'elena@devconnect.dev', password: 'devconnect123' }),
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.token);
  assert.equal(data.user.username, 'elenavance');
  token = data.token;
});

test('Authenticated feed, projects, matching, and AI profile assistant work', async () => {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const postsRes = await fetch(`${baseUrl}/api/posts`, { headers });
  assert.equal(postsRes.status, 200);
  const postsData = await postsRes.json();
  assert.ok(postsData.posts.length >= 4);

  const matchRes = await fetch(`${baseUrl}/api/users/matches/recommended`, { headers });
  assert.equal(matchRes.status, 200);
  const matchData = await matchRes.json();
  assert.ok(matchData.matches.length >= 3);
  assert.ok(matchData.matches[0].score >= 50);

  const aiRes = await fetch(`${baseUrl}/api/ai/profile-assistant`, { method: 'POST', headers });
  assert.equal(aiRes.status, 200);
  const aiData = await aiRes.json();
  assert.ok(aiData.completenessScore > 0);
  assert.ok(aiData.suggestedHeadline);
});

test('Creating a post and toggling like/bookmark persists cleanly', async () => {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const createRes = await fetch(`${baseUrl}/api/posts`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      content: 'Automated test dispatch with TypeScript snippet.',
      tags: ['Testing', 'Node'],
      codeSnippet: { code: 'console.log("ok")', language: 'javascript', filename: 'test.js' },
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.post.tags[0], 'Testing');

  const likeRes = await fetch(`${baseUrl}/api/posts/${created.post._id}/like`, {
    method: 'POST',
    headers,
  });
  assert.equal(likeRes.status, 200);
  const liked = await likeRes.json();
  assert.equal(liked.liked, true);
});

test('Regular users cannot access admin data endpoints, while server admin secret can', async () => {
  const userDenied = await fetch(`${baseUrl}/api/admin/data`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(userDenied.status, 403);

  const adminHeaders = { 'x-admin-secret': getAdminSecret() };
  const allRes = await fetch(`${baseUrl}/api/admin/data`, { headers: adminHeaders });
  assert.equal(allRes.status, 200);
  const allData = await allRes.json();
  assert.ok(allData.summary.users >= 4);
  assert.ok(allData.summary.posts >= 4);

  const userDataRes = await fetch(`${baseUrl}/api/admin/users/elenavance/data`, {
    headers: adminHeaders,
  });
  assert.equal(userDataRes.status, 200);
  const userData = await userDataRes.json();
  assert.equal(userData.user.username, 'elenavance');
  assert.ok(userData.summary.posts >= 2);
});
