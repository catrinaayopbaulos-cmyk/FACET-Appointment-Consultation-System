import View from './View.js';

/** Targeted stat/list updates: never replaces the whole page or the form. */
export default class DashboardView extends View {
  constructor() {
    super('.grid--4');
    this.recent = document.getElementById('recentNotifications');
    this.upcoming = document.getElementById('upcomingList');
    this.queueHint = document.getElementById('queueHint');
    this.profileHint = document.getElementById('facultyProfileHint');
    document.getElementById('refreshAppointments')?.addEventListener('click', () => this.trigger('refresh'));
  }

  render({ appointments = [], queue = [], notifications = [], page = '' }) {
    const count = status => appointments.filter(item => item.status === status).length;
    const values = {
      statTotal: appointments.length,
      statPending: count('Pending'),
      statApproved: count('Approved'),
      statCompleted: count('Completed'),
      statCheckedIn: appointments.filter(item => item.queueNumber).length,
      statUpcoming: appointments.filter(item => ['Approved', 'Pending'].includes(item.status)).length,
      statWaiting: queue.filter(item => item.queueStatus === 'Waiting').length,
      statSlots: 2
    };
    for (const [id, value] of Object.entries(values)) {
      const element = document.getElementById(id);
      if (element) element.textContent = String(value);
    }

    if (this.recent) {
      this.recent.innerHTML = notifications.length
        ? notifications.slice(0, 3).map(item =>
            `<div class="list-item"><span class="list-item__title">${this.escape(item.title)}</span>` +
            `<span class="status-dot"></span></div>`).join('')
        : '<p class="text-muted text-small">No notifications yet.</p>';
    }

    if (this.upcoming) {
      this.upcoming.innerHTML = appointments
        .filter(item => item.status === 'Approved')
        .slice(0, 4)
        .map(item => `<div class="list-item"><span><span class="list-item__title">${this.escape(item.studentName)}</span>` +
          `<br><span class="list-item__meta">${this.escape(item.date)} ${this.escape(item.time)}</span></span></div>`)
        .join('') || '<p class="text-muted text-small">No scheduled consultations.</p>';
    }

    if (this.queueHint) {
      const serving = queue.find(item => item.queueStatus === 'Serving');
      this.queueHint.textContent = serving ? `${serving.queueNumber} is at ${serving.counter}.` : 'No one is being served.';
    }
    if (this.profileHint) this.profileHint.textContent = 'Keep your directory details current.';
    return this;
  }

  renderError(message) {
    const hint = this.queueHint || this.profileHint;
    if (hint) hint.textContent = message;
    return this;
  }
}
