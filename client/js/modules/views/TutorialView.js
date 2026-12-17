import View from './View.js';

/** Tab switching for the How to Use FACET page. */
export default class TutorialView extends View {
  constructor() {
    super('.tutorial-tabs');
    this.element?.addEventListener('click', event => {
      const tab = event.target.closest('[data-tutorial]');
      if (!tab) return;
      this.render(tab.dataset.tutorial);
      this.trigger('tab', tab.dataset.tutorial);
    });
  }

  render(role) {
    document.querySelectorAll('[data-tutorial]').forEach(tab =>
      tab.classList.toggle('is-active', tab.dataset.tutorial === role));
    document.querySelectorAll('.tutorial-panel').forEach(panel =>
      panel.classList.toggle('is-active', panel.id === `tutorial-${role}`));
    return this;
  }
}
