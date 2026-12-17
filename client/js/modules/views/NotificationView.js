import View from './View.js';

export default class NotificationView extends View {
  constructor() {
    super('#notificationsList');
    document.getElementById('markAllRead')?.addEventListener('click', () => this.trigger('markAllRead'));
  }

  render(notifications = []) {
    if (!this.element) return this;
    if (!notifications.length) {
      return this.render('<p class="text-muted">No notifications yet.</p>');
    }
    this.element.innerHTML = notifications.map(item => `<article class="notification-item${item.isRead ? '' : ' is-unread'}">
      <span class="notification-item__icon" aria-hidden="true">◉</span>
      <div><h3 class="notification-item__title">${this.escape(item.title)}</h3><p class="notification-item__body">${this.escape(item.body)}</p></div>
    </article>`).join('');
    return this;
  }
}
