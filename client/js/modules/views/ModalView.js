import View from './View.js';

/** Shared confirmation dialog for delete actions. */
export default class ModalView extends View {
  constructor() {
    super('#deleteModal');
    document.querySelector('[data-close-modal]')?.addEventListener('click', () => this.close());
    document.getElementById('confirmDelete')?.addEventListener('click', () => {
      this.trigger('confirm', this.pendingId);
      this.close();
    });
    this.pendingId = null;
  }

  open(id, description) {
    this.pendingId = id;
    const text = document.getElementById('deleteModalText');
    if (text) text.textContent = `Delete ${description}? This cannot be undone.`;
    this.element?.classList.add('is-open');
  }

  close() { this.element?.classList.remove('is-open'); }
}
