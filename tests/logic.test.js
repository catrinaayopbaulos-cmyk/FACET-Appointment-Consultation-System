import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ValidationError,
  validateEmail,
  validatePassword,
  validateAppointment,
  validateRegistration,
  validateLogin,
  validateAvailability,
  validateStatusTransition,
  canEditAppointment,
  computeQueuePosition,
  formatCurrencyPHP,
  formatDatePH,
  summarizeByOffice,
  toCsv
} from '../client/js/modules/logic.js';

const TODAY = new Date(2026, 11, 17); // fixed reference date keeps tests pure

const validAppointment = {
  studentName: 'Juan D. Cruz',
  studentId: '2026-0001',
  courseYear: 'BSCS 3rd year',
  email: 'Juan@Dorsu.edu.ph',
  facultyId: '1',
  office: 'Faculty of Computing, Engineering, and Technology (FACET)',
  date: '2026-12-20',
  time: '09:30',
  concern: 'I would like to discuss my thesis proposal.'
};

test('validateEmail normalizes case and rejects malformed addresses', () => {
  assert.equal(validateEmail('Juan@Dorsu.edu.ph'), 'juan@dorsu.edu.ph');
  assert.throws(() => validateEmail('not-an-email'), ValidationError);
});

test('validatePassword enforces the minimum length', () => {
  assert.equal(validatePassword('Facet@2026'), 'Facet@2026');
  assert.throws(() => validatePassword('short'), error => error.field === 'password');
});

test('validateAppointment returns a frozen normalized object', () => {
  const result = validateAppointment(validAppointment, TODAY);
  assert.equal(result.email, 'juan@dorsu.edu.ph');
  assert.equal(result.serviceFee, 0);
  assert.ok(Object.isFrozen(result));
  assert.equal(validAppointment.email, 'Juan@Dorsu.edu.ph', 'input must not be mutated');
});

test('validateAppointment throws with the offending field', () => {
  assert.throws(
    () => validateAppointment({ ...validAppointment, concern: 'short' }, TODAY),
    error => error instanceof ValidationError && error.field === 'Concern'
  );
  assert.throws(
    () => validateAppointment({ ...validAppointment, date: '2026-12-01' }, TODAY),
    error => error.field === 'date'
  );
  assert.throws(
    () => validateAppointment({ ...validAppointment, office: 'Some other office' }, TODAY),
    error => error.field === 'office'
  );
});

test('validateRegistration checks password confirmation and role', () => {
  const input = {
    fullName: 'Maria Cruz', email: 'maria@dorsu.edu.ph', studentId: '2026-0002',
    role: 'student', password: 'Facet@2026', confirmPassword: 'Facet@2026'
  };
  assert.equal(validateRegistration(input).role, 'student');
  assert.throws(
    () => validateRegistration({ ...input, confirmPassword: 'Something1' }),
    error => error.field === 'confirmPassword'
  );
});

test('validateLogin requires an email and a password', () => {
  assert.equal(validateLogin({ email: 'a@b.ph', password: 'secret1' }).email, 'a@b.ph');
  assert.throws(() => validateLogin({ email: 'bad', password: 'secret1' }), ValidationError);
});

test('validateAvailability rejects an end time before the start', () => {
  const input = { date: '2026-12-20', startTime: '15:00', endTime: '09:00', maxSlots: 2 };
  assert.throws(() => validateAvailability(input, TODAY), error => error.field === 'endTime');
  assert.equal(validateAvailability({ ...input, endTime: '17:00' }, TODAY).maxSlots, 2);
});

test('validateStatusTransition allows only the documented flow', () => {
  assert.equal(validateStatusTransition('Pending', 'Approved'), 'Approved');
  assert.throws(() => validateStatusTransition('Pending', 'Completed'), ValidationError);
});

test('canEditAppointment enforces ownership', () => {
  const appointment = { studentId: '2026-0001' };
  assert.equal(canEditAppointment({ role: 'student', studentId: '2026-0001' }, appointment), true);
  assert.equal(canEditAppointment({ role: 'student', studentId: '2026-0009' }, appointment), false);
  assert.equal(canEditAppointment({ role: 'secretary' }, appointment), true);
  assert.equal(canEditAppointment(null, appointment), false);
});

test('computeQueuePosition returns the one-based waiting position', () => {
  const waiting = [{ id: 7 }, { id: 8 }, { id: 9 }];
  assert.equal(computeQueuePosition(waiting, 8), 2);
  assert.equal(computeQueuePosition(waiting, 99), null);
});

test('Intl formatters use Philippine pesos and en-PH dates', () => {
  assert.match(formatCurrencyPHP(0), /₱/);
  assert.match(formatCurrencyPHP(1250.5), /1,250\.50/);
  assert.match(formatDatePH('2026-12-20'), /December 20, 2026/);
});

test('summarizeByOffice groups counts and fees without mutating input', () => {
  const rows = [
    { office: 'FACET', status: 'Pending', serviceFee: 0 },
    { office: 'FACET', status: 'Approved', serviceFee: 50 }
  ];
  const result = summarizeByOffice(rows);
  assert.equal(result.length, 1);
  assert.equal(result[0].Pending, 1);
  assert.equal(result[0].Approved, 1);
  assert.equal(result[0].fees, 50);
  assert.equal(rows.length, 2);
});

test('toCsv escapes quotes in cell values', () => {
  const csv = toCsv([{ name: 'A "quoted" name' }], [['Name', 'name']]);
  assert.match(csv, /"A ""quoted"" name"/);
});
