import View from './View.js';
import { formatCurrencyPHP } from '../logic.js';

/** Report table and summary; all money uses the shared Intl formatter. */
export default class ReportView extends View {
  constructor() {
    super('#reportTbody');
    document.getElementById('downloadReport')?.addEventListener('click', () => this.trigger('download'));
  }

  render(summary = [], appointments = []) {
    if (this.element) {
      this.element.innerHTML = summary.length
        ? summary.map(row => `<tr><td><strong>${this.escape(row.office)}</strong></td>` +
            `<td>${row.Pending}</td><td>${row.Approved}</td><td>${row.Declined}</td>` +
            `<td>${row.Completed}</td><td><strong>${row.total}</strong></td></tr>`).join('')
        : '<tr><td colspan="6" class="data-table__empty">No data yet.</td></tr>';
    }
    const total = document.getElementById('reportTotal');
    if (total) total.textContent = String(appointments.length);
    const fees = document.getElementById('reportFees');
    if (fees) fees.textContent = formatCurrencyPHP(summary.reduce((sum, row) => sum + row.fees, 0));
    return this;
  }
}
