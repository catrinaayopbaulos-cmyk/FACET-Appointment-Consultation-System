/**
 * api-gateway.js - Activity 5
 * Client side of the REST API. It implements exactly the same interface as
 * demo-gateway.js, so controller.js and model.js do not change between
 * Activity 3 (localStorage) and Activity 5 (HTTP).
 */
import { demoGateway } from './demo-gateway.js';

const BASE = '/api';
let healthy = null;

async function probe() {
  if (healthy !== null) return healthy;
  try {
    const response = await fetch(`${BASE}/health`, { credentials: 'same-origin' });
    healthy = response.ok && (response.headers.get('content-type') || '').includes('application/json');
  } catch {
    healthy = false; // opened as a local file, or the API is not running
  }
  return healthy;
}

async function request(path, { method = 'GET', body, ...init } = {}) {
  const headers = { Accept: 'application/json', ...(init.headers || {}) };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'same-origin',
    ...init,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(payload?.error || payload?.message || `Request failed (${response.status}).`);
    error.status = response.status;
    error.field = payload?.field;
    throw error;
  }
  return payload;
}

const send = async (name, ...args) => {
  if (!(await probe())) return demoGateway[name](...args);
  return request(...argsFor(name, args));
};

/** Translate one gateway call into one REST request. */
function argsFor(name, args) {
  switch (name) {
    case 'listAppointments': return ['/appointments'];
    case 'listFaculty': return ['/faculty'];
    case 'listAvailability': return ['/availability'];
    case 'listNotifications': return ['/notifications'];
    case 'getQueue': return ['/queue'];
    case 'me': return ['/session'];
    case 'login': return ['/auth/login', { method: 'POST', body: args[0] }];
    case 'register': return ['/auth/register', { method: 'POST', body: args[0] }];
    case 'logout': return ['/auth/logout', { method: 'POST' }];
    case 'createAppointment': return ['/appointments', { method: 'POST', body: args[0] }];
    case 'patchAppointment': return [`/appointments/${args[0]}`, { method: 'PATCH', body: args[1] }];
    case 'deleteAppointment': return [`/appointments/${args[0]}`, { method: 'DELETE' }];
    case 'checkIn': return [`/appointments/${args[0]}/check-in`, { method: 'POST' }];
    case 'createAvailability': return ['/availability', { method: 'POST', body: args[0] }];
    case 'callNext': return ['/queue/call-next', { method: 'POST' }];
    case 'completeCurrent': return ['/queue/complete', { method: 'POST' }];
    case 'markNotificationsRead': return ['/notifications/read', { method: 'PATCH' }];
    default: throw new Error(`Unknown gateway method: ${name}`);
  }
}

export const apiGateway = Object.fromEntries([
  'listAppointments', 'listFaculty', 'listAvailability', 'listNotifications',
  'getQueue', 'me', 'login', 'register', 'logout', 'createAppointment',
  'patchAppointment', 'deleteAppointment', 'checkIn', 'createAvailability',
  'callNext', 'completeCurrent', 'markNotificationsRead'
].map(name => [name, (...args) => send(name, ...args)]));

/**
 * Pick a gateway at startup. `?demo=1` forces the offline localStorage demo;
 * otherwise a healthy API wins and an absent API falls back gracefully so the
 * static pages still work when opened directly from disk.
 */
export async function resolveGateway() {
  const forceDemo = new URLSearchParams(location.search).get('demo') === '1';
  if (forceDemo) return demoGateway;
  return (await probe()) ? apiGateway : demoGateway;
}
