/**
 * model.js - Activity 3
 * Holds all application state. Contains no DOM code and no fetch calls.
 * A gateway object is injected by the controller, so the same model works
 * with the Activity 3 demo gateway and the Activity 5 REST gateway.
 */
import { summarizeByOffice } from './logic.js';

const state = {
  appointments: [],
  faculty: [],
  availability: [],
  notifications: [],
  queue: [],
  user: null,
  filter: 'All',
  search: '',
  loading: false,
  error: null
};

const subscribers = new Set();

/** Publish an event to every subscribed view (through the controller). */
function publish(event, payload) {
  subscribers.forEach(listener => listener(event, payload));
}

export function subscribe(listener) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}

export const getState = () => state;

function setState(patch, event) {
  Object.assign(state, patch);
  publish(event, patch[event] ?? state);
}

export function setFilter(filter) {
  state.filter = filter;
  publish('filter', filter);
}

export function setSearch(search) {
  state.search = search;
  publish('search', search);
}

export async function loadAll(gateway) {
  setState({ loading: true, error: null }, 'loading');
  try {
    const [appointments, faculty, availability, notifications, queue] = await Promise.all([
      gateway.listAppointments(),
      gateway.listFaculty(),
      gateway.listAvailability(),
      gateway.listNotifications(),
      gateway.getQueue()
    ]);
    setState({ appointments, faculty, availability, notifications, queue, loading: false }, 'loaded');
  } catch (error) {
    setState({ loading: false, error: error.message }, 'error');
  }
}

export async function loadSession(gateway) {
  try {
    const user = await gateway.me();
    setState({ user }, 'user');
    return user;
  } catch {
    setState({ user: null }, 'user');
    return null;
  }
}

export function clearUser() {
  state.user = null;
  publish('user', null);
}

export async function addAppointment(values, gateway) {
  const created = await gateway.createAppointment(values);
  setState({ appointments: [created, ...state.appointments] }, 'appointments');
  await refreshQueue(gateway);
  return created;
}

export async function changeStatus(id, status, gateway) {
  const updated = await gateway.patchAppointment(id, { status });
  setState({
    appointments: state.appointments.map(item => (item.id === id ? updated : item))
  }, 'appointments');
  await refreshQueue(gateway);
  return updated;
}

export async function removeAppointment(id, gateway) {
  await gateway.deleteAppointment(id);
  setState({
    appointments: state.appointments.filter(item => item.id !== id)
  }, 'appointments');
  await refreshQueue(gateway);
}

export async function checkIn(id, gateway) {
  const updated = await gateway.checkIn(id);
  setState({
    appointments: state.appointments.map(item => (item.id === id ? updated : item))
  }, 'appointments');
  await refreshQueue(gateway);
  return updated;
}

export async function addAvailability(values, gateway) {
  const created = await gateway.createAvailability(values);
  setState({ availability: [...state.availability, created] }, 'availability');
  return created;
}

export async function callNext(gateway) {
  const updated = await gateway.callNext();
  setState({
    appointments: state.appointments.map(item => (item.id === updated.id ? updated : item))
  }, 'appointments');
  await refreshQueue(gateway);
  return updated;
}

export async function completeCurrent(gateway) {
  const updated = await gateway.completeCurrent();
  if (updated) {
    setState({
      appointments: state.appointments.map(item => (item.id === updated.id ? updated : item))
    }, 'appointments');
  }
  await refreshQueue(gateway);
  return updated;
}

export async function markAllRead(gateway) {
  await gateway.markNotificationsRead();
  setState({
    notifications: state.notifications.map(item => ({ ...item, isRead: true }))
  }, 'notifications');
}

export async function refreshQueue(gateway) {
  const queue = await gateway.getQueue();
  setState({ queue }, 'queue');
}

/** Derived, read-only view of appointments used by tables and dashboards. */
export function visibleAppointments() {
  let rows = [...state.appointments].reverse();
  if (state.filter !== 'All') rows = rows.filter(item => item.status === state.filter);
  const query = state.search.trim().toLowerCase();
  if (query) {
    rows = rows.filter(item =>
      [item.studentName, item.studentId, item.office, item.facultyName]
        .some(value => String(value || '').toLowerCase().includes(query))
    );
  }
  return rows;
}

export const officeSummary = () => summarizeByOffice(state.appointments);
