import View from './View.js';

/** Login and registration share one view class and one addHandlerSubmit API. */
export default class AuthFormView extends View {
  constructor(id) {
    super(`#${id}`);
    this.id = id;
    this.alert = document.getElementById('formAlert');
    this.form = this.element;
    this.form?.addEventListener('submit', event => {
      event.preventDefault();
      this.trigger('submit', Object.fromEntries(new FormData(this.form)));
    });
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
    control?.focus();
  }

  render() { return this; }
}
