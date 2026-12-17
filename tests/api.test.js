import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.js';

const OFFICE = 'Faculty of Computing, Engineering, and Technology (FACET)';
const PASSWORD = 'Facet@2026';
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

async function api(path, { cookie, body, ...options } = {}) {
  const headers = { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) };
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : null
  };
}

async function login(email, password = PASSWORD) {
  const response = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const body = await response.json();
  const setCookie = response.headers.get('set-cookie') || '';
  return { status: response.status, body, cookie: setCookie.split(';')[0] };
}

const futureDate = offset => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const validAppointment = {
  studentName: 'Should Be Overridden',
  studentId: '9999-9999',
  courseYear: 'BSCS 3rd year',
  email: 'wrong@dorsu.edu.ph',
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

test('GET /api/faculty remains public', async () => {
  const { status, body } = await api('/faculty');
  assert.equal(status, 200);
  assert.ok(body.length >= 3);
  assert.equal(body[0].fullName, 'Dr. Ana Reyes');
});

test('login sets an HttpOnly JWT cookie and /session reads it', async () => {
  const anonymous = await api('/session');
  assert.equal(anonymous.status, 200);
  assert.equal(anonymous.body, null);

  const signedIn = await login('juan@dorsu.edu.ph');
  assert.equal(signedIn.status, 200);
  assert.equal(signedIn.body.user.role, 'student');
  assert.match(signedIn.cookie, /^facet_token=/);

  const session = await api('/session', { cookie: signedIn.cookie });
  assert.equal(session.body.studentId, '2026-0001');
});

test('wrong passwords and duplicate registrations are rejected', async () => {
  const wrong = await login('juan@dorsu.edu.ph', 'WrongPassword1');
  assert.equal(wrong.status, 401);

  const duplicate = await api('/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Juan D. Cruz', email: 'juan@dorsu.edu.ph', studentId: '2026-0001',
      role: 'student', password: PASSWORD, confirmPassword: PASSWORD
    }
  });
  assert.equal(duplicate.status, 409);
});

test('creating an appointment requires login and validates input', async () => {
  const anonymous = await api('/appointments', { method: 'POST', body: validAppointment });
  assert.equal(anonymous.status, 401);

  const student = await login('juan@dorsu.edu.ph');
  const invalid = await api('/appointments', {
    method: 'POST', cookie: student.cookie,
    body: { ...validAppointment, concern: 'short' }
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.field, 'Concern');
});

test('appointments enforce ownership, status flow, check-in and delete', async () => {
  const student = await login('juan@dorsu.edu.ph');
  const otherStudent = await login('maria@dorsu.edu.ph');
  const secretary = await login('secretary@dorsu.edu.ph');

  const created = await api('/appointments', {
    method: 'POST', cookie: student.cookie, body: validAppointment
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'Pending');
  assert.equal(created.body.studentId, '2026-0001', 'server uses the signed-in identity');
  const id = created.body.id;

  const otherRead = await api(`/appointments/${id}`, { cookie: otherStudent.cookie });
  assert.equal(otherRead.status, 403, 'another student cannot read the appointment');

  const otherCheckIn = await api(`/appointments/${id}/check-in`, {
    method: 'POST', cookie: otherStudent.cookie
  });
  assert.equal(otherCheckIn.status, 403, 'another student cannot check in');

  const studentApprove = await api(`/appointments/${id}`, {
    method: 'PATCH', cookie: student.cookie, body: { status: 'Approved' }
  });
  assert.equal(studentApprove.status, 403, 'students cannot approve requests');

  const invalidJump = await api(`/appointments/${id}`, {
    method: 'PATCH', cookie: secretary.cookie, body: { status: 'Completed' }
  });
  assert.equal(invalidJump.status, 400);

  const approved = await api(`/appointments/${id}`, {
    method: 'PATCH', cookie: secretary.cookie, body: { status: 'Approved' }
  });
  assert.equal(approved.body.status, 'Approved');

  const checkedIn = await api(`/appointments/${id}/check-in`, {
    method: 'POST', cookie: student.cookie
  });
  assert.equal(checkedIn.status, 200);
  assert.match(checkedIn.body.queueNumber, /^FCT\d{3}$/);
  assert.equal(checkedIn.body.queueStatus, 'Waiting');

  const deleted = await api(`/appointments/${id}`, { method: 'DELETE', cookie: student.cookie });
  assert.equal(deleted.status, 204);
  const missing = await api(`/appointments/${id}`, { cookie: student.cookie });
  assert.equal(missing.status, 404);
});

test('queue controls and reports require the secretary role', async () => {
  const student = await login('juan@dorsu.edu.ph');
  const secretary = await login('secretary@dorsu.edu.ph');

  const denied = await api('/queue/call-next', { method: 'POST', cookie: student.cookie });
  assert.equal(denied.status, 403);

  const doubleCall = await api('/queue/call-next', { method: 'POST', cookie: secretary.cookie });
  assert.equal(doubleCall.status, 409); // seed already has FCT001 serving

  const completed = await api('/queue/complete', { method: 'POST', cookie: secretary.cookie });
  assert.equal(completed.body.queueStatus, 'Completed');

  const called = await api('/queue/call-next', { method: 'POST', cookie: secretary.cookie });
  assert.equal(called.body.queueStatus, 'Serving');
  assert.equal(called.body.counter, 'Counter 1');

  const deniedReport = await api('/reports/summary', { cookie: student.cookie });
  assert.equal(deniedReport.status, 403);
  const report = await api('/reports/summary', { cookie: secretary.cookie });
  assert.equal(report.status, 200);
  assert.equal(report.body.rows.length, 1);
});

test('notifications are private to the signed-in user', async () => {
  const student = await login('juan@dorsu.edu.ph');
  const anonymous = await api('/notifications');
  assert.equal(anonymous.status, 401);

  const list = await api('/notifications', { cookie: student.cookie });
  assert.equal(list.status, 200);
  assert.ok(list.body.length >= 3);

  const read = await api('/notifications/read', { method: 'PATCH', cookie: student.cookie });
  assert.equal(read.body.ok, true);
  const after = await api('/notifications', { cookie: student.cookie });
  assert.ok(after.body.every(item => item.isRead));
});

test('logout clears the session cookie', async () => {
  const student = await login('juan@dorsu.edu.ph');
  const response = await fetch(`${base}/auth/logout`, {
    method: 'POST',
    headers: { Cookie: student.cookie }
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('set-cookie') || '', /facet_token=;/);
});

test('unknown routes return JSON through the 404 middleware', async () => {
  const { status, body } = await api('/does-not-exist');
  assert.equal(status, 404);
  assert.match(body.error, /No route matches/);
});
