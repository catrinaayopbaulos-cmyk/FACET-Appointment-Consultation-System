import View from './View.js';
import { formatCurrencyPHP, formatDatePH } from '../logic.js';

/** Renders only the table body, so search boxes and form inputs keep focus. */
export default class AppointmentTableView extends View {
  constructor() {
    super('#appointmentsTbody');
    this.element?.addEventListener('click', event => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      this.trigger(button.dataset.action, Number(button.dataset.id));
    });

    document.getElementById('statusFilters')?.addEventListener('click', event => {
      const tab = event.target.closest('[data-filter]');
      if (!tab) return;
      document.querySelectorAll('#statusFilters .tutorial-tab')
        .forEach(el => el.classList.toggle('is-active', el === tab));
      this.trigger('filter', tab.dataset.filter);
    });

    document.getElementById('searchInput')?.addEventListener('input', event => {
      this.trigger('search', event.target.value);
    });
  }

  render(appointments, { mode = 'manage' } = {}) {
    if (!this.element) return this;
    const colSpan = { manage: 8, student: 6, faculty: 5, secretary: 5 }[mode] || 8;
    if (!appointments.length) {
      return this.render(`<tr><td colspan="${colSpan}" class="data-table__empty">No appointments found.</td></tr>`);
    }

    this.element.innerHTML = appointments.map((item, index) => {
      const statusCell = `<td><span class="badge badge--${String(item.status).toLowerCase()}">${this.escape(item.status)}</span></td>`;
      const dateCell = `<td>${this.escape(formatDatePH(item.date))}<br><span class="text-muted text-small">${this.escape(item.time)}</span></td>`;
      const studentCell = `<td><strong>${this.escape(item.studentName)}</strong><br><span class="text-muted text-small">${this.escape(item.studentId)}</span></td>`;
      const officeCell = `<td>${this.escape(item.facultyName || item.office)}</td>`;
      const concernCell = `<td>${this.escape(item.concern)}</td>`;
      const actions = [];

      if (mode === 'manage' && item.status === 'Pending') {
        actions.push(`<button class="btn btn--approve btn--sm" type="button" data-action="approve" data-id="${item.id}">Approve</button>`);
        actions.push(`<button class="btn btn--danger btn--sm" type="button" data-action="decline" data-id="${item.id}">Decline</button>`);
      }
      if (mode === 'student' && item.status === 'Approved' && !item.queueNumber) {
        actions.push(`<button class="btn btn--primary btn--sm" type="button" data-action="checkin" data-id="${item.id}">Check in</button>`);
      }
      if (mode === 'manage' || mode === 'secretary') {
        actions.push(`<button class="btn btn--danger btn--sm" type="button" data-action="delete" data-id="${item.id}">Delete</button>`);
      }
      const actionCell = `<td><div class="data-table__actions">${actions.join('') || '<span class="text-muted text-small">No actions</span>'}</div></td>`;

      if (mode === 'manage') {
        return `<tr><td>${index + 1}</td>${studentCell}${officeCell}${dateCell}${concernCell}` +
          `<td>${formatCurrencyPHP(item.serviceFee)}</td>${statusCell}${actionCell}</tr>`;
      }
      if (mode === 'student') {
        const queueCell = item.queueNumber
          ? `<td><span class="badge badge--${String(item.queueStatus || 'waiting').toLowerCase()}">${this.escape(item.queueNumber)}</span></td>`
          : '<td><span class="text-muted text-small">&mdash;</span></td>';
        return `<tr>${officeCell}${dateCell}${concernCell}${statusCell}${queueCell}${actionCell}</tr>`;
      }
      if (mode === 'faculty') {
        return `<tr>${studentCell}${dateCell}${concernCell}${statusCell}${actionCell}</tr>`;
      }
      return `<tr>${studentCell}${officeCell}${dateCell}${concernCell}${actionCell}</tr>`;
    }).join('');
    return this;
  }
}
