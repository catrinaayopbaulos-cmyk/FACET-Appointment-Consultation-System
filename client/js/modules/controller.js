/**
 * controller.js - Activity 3
 * Connects the model to the views. Views publish events with addHandler;
 * the controller calls the model and renders the result. No view calls the
 * model, and no model function touches the DOM.
 */
import * as model from './model.js';
import {
  ValidationError,
  validateAppointment,
  validateRegistration,
  validateLogin,
  validateAvailability,
  toCsv
} from './logic.js';

import ToastView from './views/ToastView.js';
import ModalView from './views/ModalView.js';
import DashboardView from './views/DashboardView.js';
import AppointmentTableView from './views/AppointmentTableView.js';
import BookingFormView from './views/BookingFormView.js';
import AuthFormView from './views/AuthFormView.js';
import QueueView from './views/QueueView.js';
import FacultyView from './views/FacultyView.js';
import NotificationView from './views/NotificationView.js';
import ReportView from './views/ReportView.js';
import AvailabilityView from './views/AvailabilityView.js';
import TutorialView from './views/TutorialView.js';

const TABLE_MODES = {
  'student-dashboard': 'student',
  'faculty-dashboard': 'faculty',
  'secretary-dashboard': 'secretary',
  'appointment-management': 'manage'
};

class Controller {
  constructor() {
    this.gateway = null;
    this.page = document.body.dataset.page || 'home';
    this.toast = new ToastView();
    this.views = {};
  }

  init(gateway) {
    this.gateway = gateway;
    model.subscribe((event, payload) => this.onModelEvent(event, payload));

    this.createViews();
    this.wireViews();
    document.getElementById('signOutBtn')?.addEventListener('click', () => this.logout());
    this.renderAll();

    model.loadSession(gateway);
    model.loadAll(gateway);
  }

  createViews() {
    if (['student-dashboard', 'faculty-dashboard', 'secretary-dashboard'].includes(this.page)) {
      this.views.dashboard = new DashboardView();
    }
    if (TABLE_MODES[this.page]) this.views.table = new AppointmentTableView();
    if (this.page === 'appointment-booking') this.views.booking = new BookingFormView();
    if (this.page === 'login') this.views.login = new AuthFormView('loginForm');
    if (this.page === 'register') this.views.register = new AuthFormView('registerForm');
    if (this.page === 'queue') this.views.queue = new QueueView();
    if (this.page === 'faculty-directory' || this.page === 'faculty-profile') {
      this.views.faculty = new FacultyView();
    }
    if (this.page === 'notifications') this.views.notifications = new NotificationView();
    if (this.page === 'reports') this.views.report = new ReportView();
    if (this.page === 'availability') this.views.availability = new AvailabilityView();
    if (this.page === 'how-to-use') this.views.tutorial = new TutorialView();
    if (this.page === 'appointment-management') this.views.modal = new ModalView();
  }

  wireViews() {
    this.views.dashboard?.addHandler('refresh', () => model.loadAll(this.gateway));

    const table = this.views.table;
    table?.addHandler('approve', id => this.changeStatus(id, 'Approved'));
    table?.addHandler('decline', id => this.changeStatus(id, 'Declined'));
    table?.addHandler('checkin', id => this.checkIn(id));
    table?.addHandler('delete', id => this.views.modal?.open(id, `appointment #${id}`));
    table?.addHandler('filter', filter => model.setFilter(filter));
    table?.addHandler('search', value => model.setSearch(value));

    this.views.modal?.addHandler('confirm', async id => {
      try {
        await model.removeAppointment(id, this.gateway);
        this.toast.render({ message: 'Appointment deleted.', kind: 'success' });
      } catch (error) {
        this.toast.render({ message: error.message, kind: 'error' });
      }
    });

    const booking = this.views.booking;
    booking?.addHandler('submit', values => this.submitBooking(values));
    booking?.addHandler('error', message => this.toast.render({ message, kind: 'error' }));

    this.views.login?.addHandler('submit', values => this.submitLogin(values));
    this.views.register?.addHandler('submit', values => this.submitRegistration(values));

    const queue = this.views.queue;
    queue?.addHandler('callNext', () => this.callNext());
    queue?.addHandler('complete', () => this.completeCurrent());
    queue?.addHandler('refresh', async () => {
      await model.refreshQueue(this.gateway);
      this.toast.render({ message: 'Queue display refreshed.' });
    });

    this.views.faculty?.addHandler('search', value => {
      const state = model.getState();
      const query = value.toLowerCase();
      const rows = state.faculty.filter(item =>
        [item.fullName, item.department, item.expertise].some(v => String(v || '').toLowerCase().includes(query)));
      this.views.faculty.render(rows, state.availability);
    });

    this.views.notifications?.addHandler('markAllRead', async () => {
      await model.markAllRead(this.gateway);
      this.toast.render({ message: 'All notifications marked as read.', kind: 'success' });
    });

    this.views.report?.addHandler('download', () => this.downloadReport());
    this.views.tutorial?.addHandler('tab', () => {});

    const availability = this.views.availability;
    availability?.addHandler('submit', values => this.submitAvailability(values));
    availability?.addHandler('error', message => this.toast.render({ message, kind: 'error' }));
  }

  // ---------- Model events -> targeted view updates ------------------------
  onModelEvent(event, payload) {
    if (event === 'error') {
      this.toast.render({ message: payload, kind: 'error' });
      return;
    }
    if (event === 'user') { this.applyUser(payload); return; }
    if (event === 'loading') return;

    this.renderAll();
  }

  renderAll() {
    const state = model.getState();
    this.views.table?.render(model.visibleAppointments(), { mode: TABLE_MODES[this.page] });
    this.views.dashboard?.render({
      appointments: state.appointments,
      queue: state.queue,
      notifications: state.notifications,
      page: this.page
    });
    this.views.queue?.render(state.queue);
    this.views.notifications?.render(state.notifications);
    this.views.report?.render(model.officeSummary(), state.appointments);
    this.views.availability?.render(state.availability);
    this.views.booking?.renderFaculty(state.faculty);

    if (this.page === 'faculty-directory') this.views.faculty?.render(state.faculty, state.availability);
    if (this.page === 'faculty-profile') {
      const id = Number(new URLSearchParams(location.search).get('id')) || 1;
      this.views.faculty?.renderProfile(
        state.faculty.find(item => item.id === id),
        state.availability.filter(slot => slot.facultyId === id)
      );
    }
    if (this.page === 'home') this.renderHome(state);
  }

  renderHome(state) {
    const set = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    set('heroFacultyCount', String(state.faculty.filter(item => item.isActive !== false).length));
    const today = new Date().toISOString().slice(0, 10);
    set('heroTodayCount', String(state.appointments.filter(item => item.date === today).length));
    set('heroQueueNumber', state.queue.find(item => item.queueStatus === 'Serving')?.queueNumber || '—');
  }

  applyUser(user) {
    const label = user?.fullName || 'Guest';
    document.querySelectorAll('.brand__tag').forEach(el => {
      el.textContent = user ? `${user.role} · FACET` : 'Appointment Consultation System';
    });

    const sessionLabel = document.getElementById('sessionLabel');
    const signIn = document.getElementById('signInLink');
    const signOut = document.getElementById('signOutBtn');
    if (sessionLabel) sessionLabel.textContent = user ? `${label} · ${user.role}` : '';
    sessionLabel?.classList.toggle('is-hidden', !user);
    signIn?.classList.toggle('is-hidden', Boolean(user));
    signOut?.classList.toggle('is-hidden', !user);

    if (user) this.toast.render({ message: `Signed in as ${label}.` });
  }

  dashboardFor(role) {
    if (role === 'faculty') return 'faculty-dashboard.html';
    if (role === 'secretary' || role === 'admin') return 'secretary-dashboard.html';
    return 'student-dashboard.html';
  }

  async logout() {
    try {
      await this.gateway.logout();
    } catch {
      // The local session is cleared even if the network request fails.
    }
    model.clearUser();
    this.toast.render({ message: 'Signed out.', kind: 'success' });
    window.setTimeout(() => { location.href = 'index.html'; }, 400);
  }

  // ---------- User actions -> model ----------------------------------------
  async changeStatus(id, status) {
    try {
      await model.changeStatus(id, status, this.gateway);
      this.toast.render({ message: `Appointment ${status.toLowerCase()}.`, kind: 'success' });
    } catch (error) {
      this.toast.render({ message: error.message, kind: 'error' });
    }
  }

  async checkIn(id) {
    try {
      const updated = await model.checkIn(id, this.gateway);
      this.toast.render({ message: `Queue number: ${updated.queueNumber}`, kind: 'success' });
    } catch (error) {
      this.toast.render({ message: error.message, kind: 'error' });
    }
  }

  async submitBooking(values) {
    this.views.booking.clearErrors();
    try {
      const validated = validateAppointment(values, new Date());
      const faculty = model.getState().faculty.find(item => item.id === Number(validated.facultyId));
      await model.addAppointment({ ...validated, facultyName: faculty?.fullName || 'FACET faculty' }, this.gateway);
      this.views.booking.renderSuccess('Your request was submitted. Wait for the secretary’s decision.');
    } catch (error) {
      if (error instanceof ValidationError) this.views.booking.showError(error);
      else this.toast.render({ message: error.message, kind: 'error' });
    }
  }

  async submitLogin(values) {
    this.views.login.clearErrors();
    try {
      const validated = validateLogin(values);
      const session = await this.gateway.login(validated);
      await model.loadSession(this.gateway);
      this.toast.render({ message: 'Signed in successfully.', kind: 'success' });
      window.setTimeout(() => {
        location.href = this.dashboardFor(session?.user?.role || model.getState().user?.role);
      }, 600);
    } catch (error) {
      if (error instanceof ValidationError) this.views.login.showError(error);
      else this.views.login.showError({ field: 'password', message: error.message });
    }
  }

  async submitRegistration(values) {
    this.views.register.clearErrors();
    try {
      const validated = validateRegistration(values);
      await this.gateway.register(validated);
      const session = await this.gateway.login({ email: validated.email, password: validated.password });
      await model.loadSession(this.gateway);
      this.toast.render({ message: 'Account created. Welcome to FACET!', kind: 'success' });
      window.setTimeout(() => {
        location.href = this.dashboardFor(session?.user?.role || validated.role);
      }, 600);
    } catch (error) {
      if (error instanceof ValidationError) this.views.register.showError(error);
      else this.views.register.showError({ field: 'email', message: error.message });
    }
  }

  async submitAvailability(values) {
    this.views.availability.clearErrors();
    try {
      const validated = validateAvailability(values, new Date());
      await model.addAvailability(validated, this.gateway);
      this.toast.render({ message: 'Availability slot published.', kind: 'success' });
      document.getElementById('availabilityForm')?.reset();
    } catch (error) {
      if (error instanceof ValidationError) this.views.availability.showError(error);
      else this.toast.render({ message: error.message, kind: 'error' });
    }
  }

  async callNext() {
    try {
      const updated = await model.callNext(this.gateway);
      this.toast.render({ message: `Now serving ${updated.queueNumber}.`, kind: 'success' });
    } catch (error) {
      this.toast.render({ message: error.message, kind: 'error' });
    }
  }

  async completeCurrent() {
    try {
      const updated = await model.completeCurrent(this.gateway);
      this.toast.render({
        message: updated ? `${updated.queueNumber} completed.` : 'No student is being served.',
        kind: updated ? 'success' : 'info'
      });
    } catch (error) {
      this.toast.render({ message: error.message, kind: 'error' });
    }
  }

  downloadReport() {
    const rows = model.officeSummary().map(row => ({
      office: row.office, pending: row.Pending, approved: row.Approved,
      declined: row.Declined, completed: row.Completed, total: row.total
    }));
    const csv = toCsv(rows, [
      ['Office', 'office'], ['Pending', 'pending'], ['Approved', 'approved'],
      ['Declined', 'declined'], ['Completed', 'completed'], ['Total', 'total']
    ]);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'facet-appointment-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.toast.render({ message: 'Report downloaded.', kind: 'success' });
  }
}

export const controller = new Controller();
