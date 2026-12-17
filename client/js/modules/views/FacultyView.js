import View from './View.js';

/** Faculty directory table and profile detail panel. */
export default class FacultyView extends View {
  constructor() {
    super('#facultyTbody');
    document.getElementById('facultySearch')?.addEventListener('input', event => {
      this.trigger('search', event.target.value);
    });
    this.element?.addEventListener('click', event => {
      const link = event.target.closest('button[data-faculty-id]');
      if (link) this.trigger('select', Number(link.dataset.facultyId));
    });
  }

  render(faculty = [], slots = []) {
    if (!this.element) return this;
    if (!faculty.length) {
      return this.render('<tr><td colspan="6" class="data-table__empty">No faculty members found.</td></tr>');
    }
    this.element.innerHTML = faculty.map(item => `<tr>
      <td><strong>${this.escape(item.fullName)}</strong></td>
      <td>${this.escape(item.department)}</td>
      <td>${this.escape(item.office)}</td>
      <td>${this.escape(item.expertise)}</td>
      <td><span class="badge badge--${item.isActive === false ? 'neutral' : 'approved'}">${item.isActive === false ? 'Inactive' : 'Active'}</span></td>
      <td><a class="btn btn--secondary btn--sm" href="faculty-profile.html?id=${item.id}">View profile</a></td>
    </tr>`).join('');
    return this;
  }

  renderProfile(member, slots = []) {
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    if (!member) return this;
    setText('profileName', member.fullName);
    setText('profileRole', `${member.department} · FACET`);
    setText('profileEmail', member.email);
    setText('profileDepartment', member.department);
    setText('profileOffice', member.office);
    setText('profileStatus', member.isActive === false ? 'Inactive' : 'Active');
    const bio = document.getElementById('profileBio');
    if (bio) bio.textContent = `${member.expertise}. Available for student consultation through the FACET appointment system.`;
    const grid = document.getElementById('profileSlots');
    if (grid) {
      grid.innerHTML = slots.length
        ? slots.map(slot => `<div class="slot is-open"><div class="slot__date">${this.escape(slot.date)}</div>` +
            `<div class="slot__time">${this.escape(slot.startTime)}–${this.escape(slot.endTime)}</div>` +
            `<span class="text-muted text-small">${slot.maxSlots} slots</span></div>`).join('')
        : '<p class="text-muted text-small">No published slots.</p>';
    }
    return this;
  }
}
