import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import http from 'node:http';

test('health endpoint returns service status', async () => {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
  await new Promise(resolve => server.close(resolve));
});

test('unknown route returns JSON 404', async () => {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/not-real`);
  assert.equal(response.status, 404);
  await new Promise(resolve => server.close(resolve));
});
