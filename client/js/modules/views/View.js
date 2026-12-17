/**
 * View.js - Activity 3
 * Base view. Every view extends this class so rendering, errors, spinners
 * and the publisher-subscriber addHandler pattern are identical everywhere.
 * Views only publish events; they never call the model.
 */
export default class View {
  constructor(selector) {
    this.element = document.querySelector(selector);
    this.handlers = new Map();
  }

  addHandler(eventName, handler) {
    this.handlers.set(eventName, handler);
    return this;
  }

  /** Called by the view's own DOM listeners. The controller receives it. */
  trigger(eventName, payload) {
    const handler = this.handlers.get(eventName);
    if (typeof handler === 'function') handler(payload);
  }

  render(markup) {
    if (this.element) this.element.innerHTML = markup;
    return this;
  }

  renderError(message) {
    return this.render(`<p class="alert alert--error">${this.escape(message)}</p>`);
  }

  renderSpinner() {
    return this.render('<div class="spinner" role="status" aria-label="Loading"></div>');
  }

  clear() {
    if (this.element) this.element.innerHTML = '';
    return this;
  }

  escape(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
}
