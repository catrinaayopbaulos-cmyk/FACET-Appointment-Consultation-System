/**
 * memory-store.js - Activity 5
 * Implements the same data gateway used by the MVC model, but on the server.
 * It is the zero-configuration driver used for REST API demonstrations and
 * automated tests. Activity 6 adds a MySQL driver with the identical API.
 */
import bcrypt from 'bcryptjs';
import { HttpError } from '../utils/http-error.js';

const OFFICE = 'Faculty of Computing, Engineering, and Technology (FACET)';

const day = offset => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

function seedData() {
  return {
    user: { id: 1, role: 'student', studentId: '2026-0001', fullName: 'Juan D. Cruz', email: 'juan@dorsu.edu.ph' },
    faculty: [
      { id: 1, fullName: 'Dr. Ana Reyes', email: 'ana.reyes@dorsu.edu.ph', department: 'Computer Studies', office: 'FACET', expertise: 'Software engineering', isActive: true },
      { id: 2, fullName: 'Prof. Benito Santos', email: 'benito.santos@dorsu.edu.ph', department: 'Engineering', office: 'FACET', expertise: 'Engineering design', isActive: true },
      { id: 3, fullName: 'Dr. Clarita Ong', email: 'clarita.ong@dorsu.edu.ph', department: 'Information Technology', office: 'FACET', expertise: 'Data systems', isActive: true },
      { id: 4, fullName: 'Prof. Diego Ramos', email: 'diego.ramos@dorsu.edu.ph', department: 'Mathematics', office: 'FACET', expertise: 'Applied mathematics', isActive: false }
    ],
    availability: [
      { id: 1, facultyId: 1, date: day(1), startTime: '08:00', endTime: '12:00', maxSlots: 4 },
      { id: 2, facultyId: 2, date: day(2), startTime: '13:00', endTime: '17:00', maxSlots: 4 }
    ],
    appointments: [
      { id: 101, studentName: 'Juan D. Cruz', studentId: '2026-0001', courseYear: 'BSCS 3rd year', email: 'juan@dorsu.edu.ph', facultyId: 1, facultyName: 'Dr. Ana Reyes', office: OFFICE, date: day(0), time: '09:00', concern: 'Thesis proposal consultation.', status: 'Approved', serviceFee: 0, queueNumber: 'FCT001', queueStatus: 'Serving', counter: 'Counter 1' },
      { id: 102, studentName: 'Maria L. Santos', studentId: '2026-0002', courseYear: 'BSCS 2nd year', email: 'maria@dorsu.edu.ph', facultyId: 2, facultyName: 'Prof. Benito Santos', office: OFFICE, date: day(0), time: '10:00', concern: 'Clarification on design requirements.', status: 'Approved', serviceFee: 0, queueNumber: 'FCT002', queueStatus: 'Waiting', counter: null },
      { id: 103, studentName: 'Pedro A. Reyes', studentId: '2026-0003', courseYear: 'BSIT 3rd year', email: 'pedro@dorsu.edu.ph', facultyId: 3, facultyName: 'Dr. Clarita Ong', office: OFFICE, date: day(1), time: '11:00', concern: 'Database deployment question.', status: 'Pending', serviceFee: 0, queueNumber: null, queueStatus: null, counter: null },
      { id: 104, studentName: 'Ana M. Bautista', studentId: '2026-0004', courseYear: 'BSCS 1st year', email: 'ana@dorsu.edu.ph', facultyId: 1, facultyName: 'Dr. Ana Reyes', office: OFFICE, date: day(2), time: '14:00', concern: 'Research title advice.', status: 'Pending', serviceFee: 0, queueNumber: null, queueStatus: null, counter: null },
      { id: 105, studentName: 'Luis P. Garcia', studentId: '2026-0005', courseYear: 'BSCS 4th year', email: 'luis@dorsu.edu.ph', facultyId: 3, facultyName: 'Dr. Clarita Ong', office: OFFICE, date: day(-1), time: '15:30', concern: 'Schedule conflict with class.', status: 'Declined', serviceFee: 0, queueNumber: null, queueStatus: null, counter: null }
    ],
    notifications: [
      { id: 1, userId: 1, title: 'Appointment approved', body: 'Your request with Dr. Ana Reyes is approved.', isRead: false },
      { id: 2, userId: 1, title: 'Check-in reminder', body: 'Check in on the date of your appointment.', isRead: false },
      { id: 3, userId: 1, title: 'Welcome to FACET', body: 'Your account is ready to use.', isRead: true }
    ],
    users: [
      { id: 1, fullName: 'Juan D. Cruz', email: 'juan@dorsu.edu.ph', studentId: '2026-0001', role: 'student', facultyId: null, passwordHash: bcrypt.hashSync('Facet@2026', 8) },
      { id: 2, fullName: 'Dr. Ana Reyes', email: 'ana.reyes@dorsu.edu.ph', studentId: 'EMP-0001', role: 'faculty', facultyId: 1, passwordHash: bcrypt.hashSync('Facet@2026', 8) },
      { id: 3, fullName: 'Maria L. Santos', email: 'maria@dorsu.edu.ph', studentId: '2026-0002', role: 'student', facultyId: null, passwordHash: bcrypt.hashSync('Facet@2026', 8) },
      { id: 4, fullName: 'FACET Secretary', email: 'secretary@dorsu.edu.ph', studentId: 'EMP-0002', role: 'secretary', facultyId: null, passwordHash: bcrypt.hashSync('Facet@2026', 8) }
    ]
  };
}

const clone = value => (value == null ? value : JSON.parse(JSON.stringify(value)));
const nextId = list => (list.length ? Math.max(...list.map(item => Number(item.id) || 0)) : 0) + 1;

export function createMemoryStore() {
  const data = seedData();

  return {
    driver: 'memory',

    async listAppointments(scope = null) {
      let rows = [...data.appointments];
      if (scope?.role === 'student') rows = rows.filter(item => item.studentId === scope.studentId);
      if (scope?.role === 'faculty') rows = rows.filter(item => item.facultyId === scope.facultyId);
      return clone(rows);
    },
    async listFaculty() { return clone(data.faculty); },
    async getFaculty(id) { return clone(data.faculty.find(item => item.id === Number(id))) || null; },
    async listAvailability() { return clone(data.availability); },
    async listNotifications(userId = null) {
      return clone(userId ? data.notifications.filter(item => item.userId === userId) : data.notifications);
    },
    async getQueue() { return clone(data.appointments.filter(item => item.queueNumber)); },
    async getSession() { return clone(data.user); },

    async findUserByEmail(email) {
      const normalized = String(email || '').toLowerCase();
      return clone(data.users.find(item => item.email.toLowerCase() === normalized)) || null;
    },

    async createUser(values) {
      const user = { ...values, id: nextId(data.users) };
      data.users.push(user);
      if (user.role === 'faculty') {
        data.faculty.push({
          id: nextId(data.faculty), fullName: user.fullName, email: user.email,
          department: 'FACET', office: 'FACET', expertise: 'Faculty', isActive: true
        });
      }
      return clone(user);
    },

    async createAppointment(values) {
      const faculty = data.faculty.find(item => item.id === Number(values.facultyId));
      const record = {
        ...values,
        id: nextId(data.appointments),
        facultyId: Number(values.facultyId),
        facultyName: faculty?.fullName || 'FACET faculty',
        status: 'Pending',
        serviceFee: 0,
        queueNumber: null,
        queueStatus: null,
        counter: null
      };
      data.appointments.push(record);
      return clone(record);
    },

    async getAppointment(id) {
      return clone(data.appointments.find(item => item.id === Number(id))) || null;
    },

    async patchAppointment(id, patch) {
      const record = data.appointments.find(item => item.id === Number(id));
      if (!record) throw new HttpError(404, 'Appointment not found.');
      const allowed = ['status', 'queueStatus', 'counter'];
      for (const key of allowed) if (key in patch) record[key] = patch[key];
      if (patch.status === 'Approved' && !record.queueNumber) {
        record.approvedAt = new Date().toISOString();
      }
      return clone(record);
    },

    async deleteAppointment(id) {
      const index = data.appointments.findIndex(item => item.id === Number(id));
      if (index === -1) throw new HttpError(404, 'Appointment not found.');
      data.appointments.splice(index, 1);
    },

    async checkIn(id) {
      const record = data.appointments.find(item => item.id === Number(id));
      if (!record) throw new HttpError(404, 'Appointment not found.');
      if (record.status !== 'Approved') throw new HttpError(400, 'Only approved appointments can check in.');
      if (record.queueNumber) throw new HttpError(400, 'This appointment already has a queue number.');
      const used = data.appointments.filter(item => item.queueNumber).length;
      Object.assign(record, {
        queueNumber: `FCT${String(used + 1).padStart(3, '0')}`,
        queueStatus: 'Waiting',
        checkedInAt: new Date().toISOString()
      });
      data.notifications.unshift({
        id: nextId(data.notifications), userId: record.userId || null,
        title: 'Checked in', body: `Your queue number is ${record.queueNumber}.`, isRead: false
      });
      return clone(record);
    },

    async createAvailability(values) {
      const record = { ...values, id: nextId(data.availability), facultyId: Number(values.facultyId) || 1 };
      data.availability.push(record);
      return clone(record);
    },

    async callNext() {
      if (data.appointments.some(item => item.queueStatus === 'Serving')) {
        throw new HttpError(409, 'A student is already being served.');
      }
      const next = data.appointments
        .filter(item => item.queueStatus === 'Waiting')
        .sort((a, b) => String(a.queueNumber).localeCompare(String(b.queueNumber)))[0];
      if (!next) throw new HttpError(409, 'No students are waiting.');
      Object.assign(next, { queueStatus: 'Serving', counter: 'Counter 1', calledAt: new Date().toISOString() });
      return clone(next);
    },

    async completeCurrent() {
      const current = data.appointments.find(item => item.queueStatus === 'Serving');
      if (!current) return null;
      Object.assign(current, {
        queueStatus: 'Completed', status: 'Completed', completedAt: new Date().toISOString()
      });
      return clone(current);
    },

    async markNotificationsRead(userId = null) {
      data.notifications = data.notifications.map(item =>
        (!userId || item.userId === userId) ? { ...item, isRead: true } : item);
    }
  };
}

export default createMemoryStore;
