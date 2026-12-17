/**
 * logic.js - Activity 2
 * Pure business rules for the FACET Appointment Consultation System.
 *
 * RULES FOR THIS FILE:
 *  - no DOM access (no document, window, or alert)
 *  - no network access (no fetch)
 *  - no mutation of the caller's input
 *  - invalid data throws ValidationError with the field name attached
 * Every date rule receives an explicit reference Date so the functions are
 * deterministic and easy to unit test.
 */

export const OFFICES = Object.freeze([
  'Faculty of Computing, Engineering, and Technology (FACET)'
]);
export const STATUSES = Object.freeze(['Pending', 'Approved', 'Declined', 'Completed']);
export const SERVICE_FEE_PHP = Object.freeze(0);
export const ALLOWED_TRANSITIONS = Object.freeze({
  Pending: ['Approved', 'Declined'],
  Approved: ['Completed'],
  Declined: [],
  Completed: []
});

export class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

const hasText = value => typeof value === 'string' && value.trim().length > 0;

function requireText(value, field, { min = 1, max = 200 } = {}) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < min) throw new ValidationError(field, `${field} is required.`);
  if (text.length > max) throw new ValidationError(field, `${field} must be at most ${max} characters.`);
  return text;
}

export function validateEmail(value) {
  const email = requireText(value, 'email', { max: 150 }).toLowerCase();
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email)) throw new ValidationError('email', 'Enter a valid email address.');
  return email;
}

export function validatePassword(value, field = 'password') {
  const password = typeof value === 'string' ? value : '';
  if (password.length < 8) throw new ValidationError(field, 'Password must be at least 8 characters.');
  if (password.length > 128) throw new ValidationError(field, 'Password is too long.');
  return password;
}

export function validateId(value, field) {
  return requireText(value, field, { max: 64 });
}

/** Parse a YYYY-MM-DD or YYYY-MM-DDTHH:mm value into a local Date. */
function toDate(value) {
  if (value instanceof Date) return value;
  if (typeof value !== 'string') return new Date(NaN);
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (!match) return new Date(NaN);
  const [, y, m, d, hh = '0', mm = '0'] = match;
  return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm));
}

const dayStart = date => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export function validateDate(value, field, referenceDate) {
  const parsed = toDate(value);
  if (Number.isNaN(parsed.getTime())) throw new ValidationError(field, 'Enter a valid date.');
  if (dayStart(parsed).getTime() < dayStart(referenceDate).getTime()) {
    throw new ValidationError(field, 'The date cannot be in the past.');
  }
  const limit = new Date(referenceDate.getFullYear() + 1, referenceDate.getMonth(), referenceDate.getDate());
  if (parsed > limit) throw new ValidationError(field, 'Choose a date within the next 12 months.');
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
}

export function validateTime(value, field) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || ''))) {
    throw new ValidationError(field, 'Enter a valid time in 24-hour format.');
  }
  return String(value);
}

/** Normalized appointment request. Throws on the first invalid rule. */
export function validateAppointment(input, referenceDate) {
  if (!input || typeof input !== 'object') throw new ValidationError('form', 'Appointment details are missing.');
  const office = requireText(input.office, 'office', { max: 200 });
  if (!OFFICES.includes(office)) throw new ValidationError('office', 'Select a valid FACET office.');
  return Object.freeze({
    studentName: requireText(input.studentName, 'studentName', { max: 150 }),
    studentId: validateId(input.studentId, 'studentId'),
    courseYear: typeof input.courseYear === 'string' ? input.courseYear.trim().slice(0, 100) : '',
    email: validateEmail(input.email),
    facultyId: validateId(input.facultyId, 'facultyId'),
    office,
    date: validateDate(input.date, 'date', referenceDate),
    time: validateTime(input.time, 'time'),
    concern: requireText(input.concern, 'Concern', { min: 10, max: 1000 }),
    serviceFee: SERVICE_FEE_PHP
  });
}

export function validateRegistration(input) {
  if (!input || typeof input !== 'object') throw new ValidationError('form', 'Registration details are missing.');
  const password = validatePassword(input.password);
  if (input.confirmPassword !== password) {
    throw new ValidationError('confirmPassword', 'Passwords do not match.');
  }
  const role = requireText(input.role, 'role', { max: 20 });
  if (!['student', 'faculty', 'secretary'].includes(role)) {
    throw new ValidationError('role', 'Select a valid role.');
  }
  return Object.freeze({
    fullName: requireText(input.fullName, 'fullName', { max: 150 }),
    email: validateEmail(input.email),
    studentId: validateId(input.studentId, 'studentId'),
    role,
    password
  });
}

export function validateLogin(input) {
  if (!input || typeof input !== 'object') throw new ValidationError('form', 'Sign-in details are missing.');
  return Object.freeze({
    email: validateEmail(input.email),
    password: requireText(input.password, 'password', { max: 128 })
  });
}

export function validateAvailability(input, referenceDate) {
  if (!input || typeof input !== 'object') throw new ValidationError('form', 'Availability details are missing.');
  const start = validateTime(input.startTime, 'startTime');
  const end = validateTime(input.endTime, 'endTime');
  if (end <= start) throw new ValidationError('endTime', 'End time must be after the start time.');
  const maxSlots = Number(input.maxSlots || 1);
  if (!Number.isInteger(maxSlots) || maxSlots < 1 || maxSlots > 50) {
    throw new ValidationError('maxSlots', 'Slots must be a whole number from 1 to 50.');
  }
  return Object.freeze({
    date: validateDate(input.date, 'date', referenceDate),
    startTime: start,
    endTime: end,
    maxSlots
  });
}

export function validateStatusTransition(current, next) {
  if (!STATUSES.includes(next)) throw new ValidationError('status', 'Unknown status.');
  if (!ALLOWED_TRANSITIONS[current]?.includes(next)) {
    throw new ValidationError('status', `Cannot change ${current} to ${next}.`);
  }
  return next;
}

/** Ownership rule shared by the client and (again) by the server. */
export function canEditAppointment(user, appointment) {
  if (!user || !appointment) return false;
  if (['secretary', 'admin'].includes(user.role)) return true;
  return user.role === 'student' && user.studentId === appointment.studentId;
}

export function computeQueuePosition(waiting, appointmentId) {
  const index = waiting.findIndex(item => item.id === appointmentId);
  return index === -1 ? null : index + 1;
}

/* ---------- Intl formatters (pure: same input always gives same output) --- */

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const longDate = new Intl.DateTimeFormat('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
const shortDate = new Intl.DateTimeFormat('en-PH', { year: 'numeric', month: 'short', day: '2-digit' });
const timeFmt = new Intl.DateTimeFormat('en-PH', { hour: '2-digit', minute: '2-digit', hour12: true });
const dateTimeFmt = new Intl.DateTimeFormat('en-PH', {
  year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
});

export const formatCurrencyPHP = amount => peso.format(Number(amount) || 0);
export const formatDatePH = value => longDate.format(toDate(value));
export const formatShortDatePH = value => shortDate.format(toDate(value));
export const formatTimePH = value => timeFmt.format(toDate(value));
export const formatDateTimePH = value => dateTimeFmt.format(toDate(value));

/** Aggregation used by the reports page. Does not mutate the input array. */
export function summarizeByOffice(appointments) {
  const rows = new Map();
  for (const item of appointments) {
    const key = item.office;
    const row = rows.get(key) || {
      office: key, Pending: 0, Approved: 0, Declined: 0, Completed: 0, total: 0, fees: 0
    };
    const status = STATUSES.includes(item.status) ? item.status : 'Pending';
    row[status] += 1;
    row.total += 1;
    row.fees += Number(item.serviceFee) || 0;
    rows.set(key, row);
  }
  return [...rows.values()];
}

export function toCsv(rows, columns) {
  const escapeCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const header = columns.map(([label]) => escapeCell(label)).join(',');
  const body = rows.map(row => columns.map(([, key]) => escapeCell(row[key])).join(','));
  return [header, ...body].join('\r\n');
}
