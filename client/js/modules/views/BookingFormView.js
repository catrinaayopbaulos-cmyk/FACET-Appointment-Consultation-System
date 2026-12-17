import View from './View.js';

/** Booking form: publishes values, renders targeted errors and faculty options. */
export default class BookingFormView extends View {
  constructor() {
    super('#bookingForm');
    this.form = this.element;
    this.success = document.getElementById('formSuccess');
    this.alert = document.getElementById('formAlert');
    this.form?.addEventListener('submit', event => {
      event.preventDefault();
      this.trigger('submit', Object.fromEntries(new FormData(this.form)));
    });
  }

  clearErrors() {
    this.form?.querySelectorAll('[data-error-for]').forEach(slot => { slot.textContent = ''; });
    this.form?.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    this.alert?.classList.add('is-hidden');
    this.success?.classList.add('is-hidden');
  }

  showError(error) {
    const field = error.field && error.field !== 'form' ? error.field : null;
    const slot = field && this.form?.querySelector(`[data-error-for="${field}"]`);
    const control = field && document.getElementById(field);
    if (slot) slot.textContent = error.message;
    if (control) control.setAttribute('aria-invalid', 'true');
    if (this.alert) {
      this.alert.textContent = error.message;
      this.alert.classList.remove('is-hidden');
    }
    control?.focus();
    this.trigger('error', error.message);
  }

  renderSuccess(message) {
    if (this.success) {
      this.success.textContent = message;
      this.success.classList.remove('is-hidden');
    }
    this.form?.reset();
    this.clearErrors();
    this.success?.classList.remove('is-hidden');
    this.trigger('success', message);
  }

  renderFaculty(faculty) {
    const select = document.getElementById('facultyId');
    if (!select) return this;
    select.innerHTML = '<option value="">Select a faculty member</option>' +
      faculty.filter(item => item.isActive !== false)
        .map(item => `<option value="${item.id}">${this.escape(item.fullName)} — ${this.escape(item.department)}</option>`)
        .join('');
    return this;
  }
}
