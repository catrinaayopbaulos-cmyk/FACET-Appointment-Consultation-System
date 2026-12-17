import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.js';

const OFFICE = 'Faculty of Computing, Engineering, and Technology (FACET)';
let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

async function api(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : null
  };
}

const futureDate = offset => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const validAppointment = {
  studentName: 'Test Student',
  studentId: '2026-9001',
  courseYear: 'BSCS 3rd year',
  email: 'test.student@dorsu.edu.ph',
  facultyId: '1',
  office: OFFICE,
  date: futureDate(3),
  time: '09:30',
  concern: 'I would like to discuss my thesis proposal.'
};

test('GET /api/health identifies the service and driver', async () => {
  const { status, body } = await api('/health');
  assert.equal(status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.driver, 'memory');
});

test('GET /api/faculty returns seeded faculty', async () => {
  const { status, body } = await api('/faculty');
  assert.equal(status, 200);
  assert.ok(body.length >= 3);
  assert.equal(body[0].fullName, 'Dr. Ana Reyes');
});

test('POST /api/appointments validates input and returns 400 with a field', async () => {
  const { status, body } = await api('/appointments', {
    method: 'POST',
    body: { ...validAppointment, concern: 'short' }
  });
  assert.equal(status, 400);
  assert.equal(body.field, 'Concern');
});

test('appointment CRUD, status flow and check-in work through REST', async () => {
  const created = await api('/appointments', { method: 'POST', body: validAppointment });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'Pending');
  const id = created.body.id;

  const invalidJump = await api(`/appointments/${id}`, {
    method: 'PATCH', body: { status: 'Completed' }
  });
  assert.equal(invalidJump.status, 400);

  const approved = await api(`/appointments/${id}`, {
    method: 'PATCH', body: { status: 'Approved' }
  });
  assert.equal(approved.body.status, 'Approved');

  const checkedIn = await api(`/appointments/${id}/check-in`, { method: 'POST' });
  assert.equal(checkedIn.status, 200);
  assert.match(checkedIn.body.queueNumber, /^FCT\d{3}$/);
  assert.equal(checkedIn.body.queueStatus, 'Waiting');

  const single = await api(`/appointments/${id}`);
  assert.equal(single.body.id, id);

  const deleted = await api(`/appointments/${id}`, { method: 'DELETE' });
  assert.equal(deleted.status, 204);
  const missing = await api(`/appointments/${id}`);
  assert.equal(missing.status, 404);
});

test('queue controls call and complete one student at a time', async () => {
  const doubleCall = await api('/queue/call-next', { method: 'POST' });
  assert.equal(doubleCall.status, 409); // seed already has FCT001 serving

  const completed = await api('/queue/complete', { method: 'POST' });
  assert.equal(completed.status, 200);
  assert.equal(completed.body.queueStatus, 'Completed');

  const called = await api('/queue/call-next', { method: 'POST' });
  assert.equal(called.status, 200);
  assert.equal(called.body.queueStatus, 'Serving');
  assert.equal(called.body.counter, 'Counter 1');
});

test('reports summary aggregates appointments by office', async () => {
  const { status, body } = await api('/reports/summary');
  assert.equal(status, 200);
  assert.equal(body.rows.length, 1);
  assert.equal(body.rows[0].office, OFFICE);
  assert.ok(body.total >= 5);
});

test('unknown routes return JSON through the 404 middleware', async () => {
  const { status, body } = await api('/does-not-exist');
  assert.equal(status, 404);
  assert.match(body.error, /No route matches/);
});
