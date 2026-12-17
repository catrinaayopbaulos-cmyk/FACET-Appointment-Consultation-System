import View from './View.js';

/** Renders the shared toast component. Publishes no events. */
export default class ToastView extends View {
  constructor() { super('#toast'); }

  render({ message, kind = 'info' }) {
    if (!this.element) return this;
    this.element.textContent = message;
    this.element.className = `toast is-visible${kind === 'success' ? ' toast--success' : ''}${kind === 'error' ? ' toast--error' : ''}`;
    window.setTimeout(() => this.element?.classList.remove('is-visible'), 3500);
    return this;
  }
}
