/**
 * demo-gateway.js - Activity 3
 * Implements the same interface as the Activity 5 REST gateway using
 * localStorage. It lets the MVC views be demonstrated before the server
 * exists and remains available with the ?demo=1 URL flag for offline previews.
 */
const KEY = 'facet_demo_state_v2';

const seed = () => ({
  faculty: [
    { id: 1, fullName: 'Dr. Ana Reyes', email: 'ana.reyes@dorsu.edu.ph', department: 'Computer Studies', office: 'FACET', expertise: 'Software engineering', isActive: true },
    { id: 2, fullName: 'Prof. Benito Santos', email: 'benito.santos@dorsu.edu.ph', department: 'Engineering', office: 'FACET', expertise: 'Engineering design', isActive: true },
    { id: 3, fullName: 'Dr. Clarita Ong', email: 'clarita.ong@dorsu.edu.ph', department: 'Information Technology', office: 'FACET', expertise: 'Data systems', isActive: true },
    { id: 4, fullName: 'Prof. Diego Ramos', email: 'diego.ramos@dorsu.edu.ph', department: 'Mathematics', office: 'FACET', expertise: 'Applied mathematics', isActive: false }
  ],
  availability: [
    { id: 1, facultyId: 1, date: '2026-12-18', startTime: '08:00', endTime: '12:00', maxSlots: 4 },
    { id: 2, facultyId: 2, date: '2026-12-19', startTime: '13:00', endTime: '17:00', maxSlots: 4 }
  ],
  appointments: [
    { id: 101, studentName: 'Juan D. Cruz', studentId: '2026-0001', facultyId: 1, facultyName: 'Dr. Ana Reyes', office: 'Faculty of Computing, Engineering, and Technology (FACET)', date: '2026-12-18', time: '09:00', concern: 'Thesis proposal consultation.', status: 'Approved', serviceFee: 0, queueNumber: 'FCT001', queueStatus: 'Serving', counter: 'Counter 1' },
    { id: 102, studentName: 'Maria L. Santos', studentId: '2026-0002', facultyId: 2, facultyName: 'Prof. Benito Santos', office: 'Faculty of Computing, Engineering, and Technology (FACET)', date: '2026-12-18', time: '10:00', concern: 'Clarification on design requirements.', status: 'Approved', serviceFee: 0, queueNumber: 'FCT002', queueStatus: 'Waiting', counter: null },
    { id: 103, studentName: 'Pedro A. Reyes', studentId: '2026-0003', facultyId: 3, facultyName: 'Dr. Clarita Ong', office: 'Faculty of Computing, Engineering, and Technology (FACET)', date: '2026-12-19', time: '11:00', concern: 'Database deployment question.', status: 'Pending', serviceFee: 0, queueNumber: null, queueStatus: null, counter: null },
    { id: 104, studentName: 'Ana M. Bautista', studentId: '2026-0004', facultyId: 1, facultyName: 'Dr. Ana Reyes', office: 'Faculty of Computing, Engineering, and Technology (FACET)', date: '2026-12-20', time: '14:00', concern: 'Research title advice.', status: 'Pending', serviceFee: 0, queueNumber: null, queueStatus: null, counter: null },
    { id: 105, studentName: 'Luis P. Garcia', studentId: '2026-0005', facultyId: 3, facultyName: 'Dr. Clarita Ong', office: 'Faculty of Computing, Engineering, and Technology (FACET)', date: '2026-12-17', time: '15:30', concern: 'Schedule conflict with class.', status: 'Declined', serviceFee: 0, queueNumber: null, queueStatus: null, counter: null }
  ],
  notifications: [
    { id: 1, title: 'Appointment approved', body: 'Your request with Dr. Ana Reyes is approved.', isRead: false },
    { id: 2, title: 'Check-in reminder', body: 'Check in on the date of your appointment.', isRead: false },
    { id: 3, title: 'Welcome to FACET', body: 'Your account is ready to use.', isRead: true }
  ],
  user: { id: 1, role: 'student', studentId: '2026-0001', fullName: 'Juan D. Cruz' }
});

function read() {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const initial = seed();
  localStorage.setItem(KEY, JSON.stringify(initial));
  return initial;
}

function write(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

const clone = value => JSON.parse(JSON.stringify(value));
const nextId = list => (list.length ? Math.max(...list.map(item => Number(item.id) || 0)) : 0) + 1;

export const demoGateway = {
  async listAppointments() { return clone(read().appointments); },
  async listFaculty() { return clone(read().faculty); },
  async listAvailability() { return clone(read().availability); },
  async listNotifications() { return clone(read().notifications); },
  async me() { return clone(read().user); },

  async login({ email }) {
    const data = read();
    const user = { ...data.user, email };
    data.user = user;
    write(data);
    return clone(user);
  },

  async register(values) {
    const data = read();
    data.user = {
      id: nextId([{ id: data.user?.id || 0 }]),
      role: values.role,
      studentId: values.studentId,
      fullName: values.fullName,
      email: values.email
    };
    write(data);
    return clone(data.user);
  },

  async logout() {
    const data = read();
    data.user = null;
    write(data);
  },

  async getQueue() {
    return clone(read().appointments.filter(item => item.queueNumber));
  },

  async createAppointment(values) {
    const data = read();
    const faculty = data.faculty.find(item => item.id === Number(values.facultyId));
    const record = {
      ...values,
      id: nextId(data.appointments),
      facultyId: Number(values.facultyId),
      facultyName: faculty?.fullName || 'FACET faculty',
      status: 'Pending',
      queueNumber: null,
      queueStatus: null,
      counter: null
    };
    data.appointments.push(record);
    write(data);
    return clone(record);
  },

  async patchAppointment(id, patch) {
    const data = read();
    const record = data.appointments.find(item => item.id === Number(id));
    if (!record) throw new Error('Appointment not found.');
    if (patch.status === 'Approved' && !record.queueNumber) {
      const used = data.appointments.filter(item => item.queueNumber).length;
      record.approvedAt = new Date().toISOString();
      record.checkInToken = `check-${record.id}-${used + 1}`;
    }
    Object.assign(record, patch);
    write(data);
    return clone(record);
  },

  async checkIn(id) {
    const data = read();
    const record = data.appointments.find(item => item.id === Number(id));
    if (!record) throw new Error('Appointment not found.');
    const used = data.appointments.filter(item => item.queueNumber).length;
    Object.assign(record, {
      queueNumber: `FCT${String(used + 1).padStart(3, '0')}`,
      queueStatus: 'Waiting',
      checkedInAt: new Date().toISOString()
    });
    data.notifications.unshift({ id: nextId(data.notifications), title: 'Checked in', body: `Your queue number is ${record.queueNumber}.`, isRead: false });
    write(data);
    return clone(record);
  },

  async deleteAppointment(id) {
    const data = read();
    data.appointments = data.appointments.filter(item => item.id !== Number(id));
    write(data);
  },

  async createAvailability(values) {
    const data = read();
    const record = { ...values, id: nextId(data.availability), facultyId: 1 };
    data.availability.push(record);
    write(data);
    return clone(record);
  },

  async callNext() {
    const data = read();
    const serving = data.appointments.find(item => item.queueStatus === 'Serving');
    if (serving) throw new Error('A student is already being served.');
    const next = data.appointments.find(item => item.queueStatus === 'Waiting');
    if (!next) throw new Error('No students are waiting.');
    next.queueStatus = 'Serving';
    next.counter = 'Counter 1';
    next.calledAt = new Date().toISOString();
    write(data);
    return clone(next);
  },

  async completeCurrent() {
    const data = read();
    const current = data.appointments.find(item => item.queueStatus === 'Serving');
    if (!current) return null;
    current.queueStatus = 'Completed';
    current.status = 'Completed';
    current.completedAt = new Date().toISOString();
    write(data);
    return clone(current);
  },

  async markNotificationsRead() {
    const data = read();
    data.notifications = data.notifications.map(item => ({ ...item, isRead: true }));
    write(data);
  }
};
