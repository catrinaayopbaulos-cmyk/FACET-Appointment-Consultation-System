import View from './View.js';

export default class AvailabilityView extends View {
  constructor() {
    super('#availabilityGrid');
    this.form = document.getElementById('availabilityForm');
    this.alert = document.getElementById('formAlert');
    this.form?.addEventListener('submit', event => {
      event.preventDefault();
      this.trigger('submit', Object.fromEntries(new FormData(this.form)));
    });
  }

  render(slots = []) {
    if (!this.element) return this;
    const count = document.getElementById('slotCount');
    if (count) count.textContent = `${slots.length} slots`;
    this.element.innerHTML = slots.length
      ? slots.map(slot => `<div class="slot is-open"><div class="slot__date">${this.escape(slot.date)}</div>` +
          `<div class="slot__time">${this.escape(slot.startTime)}&ndash;${this.escape(slot.endTime)}</div>` +
          `<span class="text-muted text-small">${slot.maxSlots} slots</span></div>`).join('')
      : '<p class="text-muted">No published slots yet.</p>';
    return this;
  }

  clearErrors() {
    this.form?.querySelectorAll('[data-error-for]').forEach(slot => { slot.textContent = ''; });
    this.form?.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    this.alert?.classList.add('is-hidden');
  }

  showError(error) {
    const slot = error.field && this.form?.querySelector(`[data-error-for="${error.field}"]`);
    const control = error.field && document.getElementById(error.field);
    if (slot) slot.textContent = error.message;
    if (control) control.setAttribute('aria-invalid', 'true');
    if (this.alert) {
      this.alert.textContent = error.message;
      this.alert.classList.remove('is-hidden');
    }
    this.trigger('error', error.message);
  }
}
