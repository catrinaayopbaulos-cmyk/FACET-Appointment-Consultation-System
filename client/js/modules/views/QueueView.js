import View from './View.js';

/** Public queue board plus secretary controls; same palette as every portal. */
export default class QueueView extends View {
  constructor() {
    super('.queue-board');
    const bind = (id, event) => document.getElementById(id)
      ?.addEventListener('click', () => this.trigger(event));
    bind('callNextBtn', 'callNext');
    bind('completeBtn', 'complete');
    bind('refreshQueueBtn', 'refresh');
  }

  render(queue = []) {
    const serving = queue.find(item => item.queueStatus === 'Serving');
    const waiting = queue.filter(item => item.queueStatus === 'Waiting');
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText('queueNumber', serving?.queueNumber || '—');
    setText('queueStudent', serving ? serving.studentName : 'Please wait for your number.');
    setText('queueCounter', serving?.counter || '');
    setText('queueClock', new Date().toLocaleString('en-PH'));

    const next = document.getElementById('nextNumbers');
    if (next) {
      next.innerHTML = waiting.length
        ? waiting.slice(0, 5).map(item => `<span class="queue-chip">${this.escape(item.queueNumber)}</span>`).join('')
        : '<span class="queue-chip">No waiting students</span>';
    }
    return this;
  }
}
