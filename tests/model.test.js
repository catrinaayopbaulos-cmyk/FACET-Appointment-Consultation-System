import test from 'node:test';
import assert from 'node:assert/strict';
import * as model from '../client/js/modules/model.js';

const makeGateway = () => {
  let appointments = [
    { id: 1, studentName: 'Juan', studentId: 'A1', office: 'FACET', status: 'Pending', serviceFee: 0, date: '2026-12-20', time: '09:00' },
    { id: 2, studentName: 'Maria', studentId: 'A2', office: 'FACET', status: 'Approved', serviceFee: 0, date: '2026-12-21', time: '10:00' }
  ];
  return {
    listAppointments: async () => structuredClone(appointments),
    listFaculty: async () => [{ id: 1, fullName: 'Dr. Ana' }],
    listAvailability: async () => [],
    listNotifications: async () => [],
    getQueue: async () => [],
    me: async () => null,
    createAppointment: async values => { const row = { id: 3, ...values }; appointments.push(row); return row; },
    patchAppointment: async (id, patch) => {
      appointments = appointments.map(row => row.id === id ? { ...row, ...patch } : row);
      return appointments.find(row => row.id === id);
    },
    deleteAppointment: async id => { appointments = appointments.filter(row => row.id !== id); },
    checkIn: async id => ({ ...appointments.find(row => row.id === id), queueNumber: 'FCT001', queueStatus: 'Waiting' })
  };
};

test('loadAll fills state and publishes loaded', async () => {
  const events = [];
  const unsubscribe = model.subscribe((event) => events.push(event));
  await model.loadAll(makeGateway());
  const state = model.getState();
  assert.equal(state.appointments.length, 2);
  assert.equal(state.faculty[0].fullName, 'Dr. Ana');
  assert.ok(events.includes('loaded'));
  unsubscribe();
});

test('visibleAppointments applies filter and search without mutating state', async () => {
  await model.loadAll(makeGateway());
  assert.equal(model.visibleAppointments().length, 2);
  model.setFilter('Approved');
  assert.deepEqual(model.visibleAppointments().map(row => row.id), [2]);
  model.setFilter('All');
  model.setSearch('maria');
  assert.deepEqual(model.visibleAppointments().map(row => row.id), [2]);
  model.setSearch('');
  model.setFilter('All');
});

test('addAppointment, changeStatus and removeAppointment update the model', async () => {
  const gateway = makeGateway();
  await model.loadAll(gateway);
  await model.addAppointment({ studentName: 'Pedro', status: 'Pending' }, gateway);
  assert.equal(model.getState().appointments.length, 3);
  await model.changeStatus(1, 'Approved', gateway);
  assert.equal(model.getState().appointments.find(row => row.id === 1).status, 'Approved');
  await model.removeAppointment(2, gateway);
  assert.equal(model.getState().appointments.some(row => row.id === 2), false);
});

test('officeSummary uses the pure aggregation helper', async () => {
  await model.loadAll(makeGateway());
  const summary = model.officeSummary();
  assert.equal(summary[0].office, 'FACET');
  assert.equal(summary[0].Pending, 1);
  assert.equal(summary[0].Approved, 1);
});
