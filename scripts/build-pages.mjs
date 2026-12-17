/**
 * build-pages.mjs
 * Generates every static HTML page from one shared FACET V2 shell.
 * Keeping the shell here guarantees that the student, faculty and secretary
 * portals can never drift into different visual themes.
 *
 * Run: npm run build:pages
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('client');

const navLink = (href, label, active = false) =>
  `<a href="${href}"${active ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`;

const header = (active = '') => `
  <header class="site-header">
    <a class="brand" href="index.html" aria-label="FACET home">
      <span class="brand__mark"><img src="assets/facet-logo.png" alt="FACET logo"></span>
      <span><span class="brand__name">FACET</span><span class="brand__tag">Appointment Consultation System</span></span>
    </a>
    <button class="menu-toggle" type="button" id="menuToggle" aria-label="Toggle navigation" aria-expanded="false">&#9776;</button>
    <nav class="top-nav" id="topNav" aria-label="Primary navigation">
      ${navLink('index.html', 'Home', active === 'home')}
      ${navLink('faculty-directory.html', 'Faculty Directory', active === 'directory')}
      ${navLink('appointment-booking.html', 'Book Appointment', active === 'booking')}
      ${navLink('how-to-use.html', 'How to Use FACET', active === 'tutorial')}
      ${navLink('queue.html', 'Queue Display', active === 'queue')}
    </nav>
    <div class="header-actions">
      <span class="header-actions__user is-hidden" id="sessionLabel"></span>
      <a class="btn btn--ghost" href="login.html" id="signInLink">Sign in</a>
      <button class="btn btn--ghost is-hidden" type="button" id="signOutBtn">Sign out</button>
      <a class="btn btn--primary" href="appointment-booking.html">Book an appointment</a>
    </div>
  </header>`;

const SIDEBAR = {
  student: [
    ['student-dashboard.html', '⌂', 'My Dashboard', 'dashboard'],
    ['appointment-booking.html', '＋', 'Book Appointment', 'booking'],
    ['student-dashboard.html#my-appointments', '☰', 'My Appointments', 'my-appointments'],
    ['notifications.html', '◉', 'Notifications', 'notifications'],
    ['how-to-use.html', '▶', 'How to Use FACET', 'tutorial']
  ],
  faculty: [
    ['faculty-dashboard.html', '⌂', 'My Dashboard', 'dashboard'],
    ['availability.html', '▦', 'Manage Availability', 'availability'],
    ['appointment-management.html', '☰', 'My Appointments', 'appointments'],
    ['faculty-profile.html?id=1', '◍', 'My Profile', 'profile'],
    ['notifications.html', '◉', 'Notifications', 'notifications'],
    ['how-to-use.html', '▶', 'How to Use FACET', 'tutorial']
  ],
  secretary: [
    ['secretary-dashboard.html', '⌂', 'My Dashboard', 'dashboard'],
    ['appointment-management.html', '☰', 'Manage Appointments', 'appointments'],
    ['queue.html', '🎫', 'Queue Management', 'queue'],
    ['faculty-directory.html', '◍', 'Faculty Directory', 'directory'],
    ['reports.html', '▤', 'Reports', 'reports'],
    ['notifications.html', '◉', 'Notifications', 'notifications'],
    ['how-to-use.html', '▶', 'How to Use FACET', 'tutorial']
  ]
};

const sidebar = (role, active) => {
  const links = SIDEBAR[role] || [];
  return `
    <aside class="sidebar" aria-label="${role} portal navigation">
      <p class="sidebar__label">${role} portal</p>
      <nav class="sidebar__nav">
        ${links.map(([href, icon, label, key]) =>
          `<a class="sidebar__link${key === active ? ' is-active' : ''}" href="${href}">` +
          `<span class="sidebar__icon" aria-hidden="true">${icon}</span>${label}</a>`
        ).join('\n        ')}
      </nav>
      <p class="sidebar__note">All portals share the same FACET V2 palette and components. Orange marks the active section.</p>
    </aside>`;
};

const footer = () => `
  <footer class="site-footer">
    <div class="site-footer__inner">
      <span>&copy; <span data-year></span> <strong>FACET</strong> &middot; Faculty of Computing, Engineering, and Technology</span>
      <span><a href="user-guide.html">User Guide</a> &middot; <a href="how-to-use.html">Video Tutorials</a> &middot; <a href="index.html">Home</a></span>
    </div>
  </footer>`;

const shell = ({ title, page, role = '', active = '', content }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="FACET Appointment Consultation System - ${title}">
  <title>${title} | FACET</title>
  <link rel="icon" type="image/png" href="assets/facet-logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/design-system.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/pages.css">
</head>
<body data-page="${page}" data-role="${role || 'public'}">
${header(active)}
${role ? `<div class="app-shell">${sidebar(role, active)}<main class="app-main"><div class="content-width">${content}</div></main></div>` : `<main>${content}</main>`}
${footer()}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script type="module" src="js/main.js"></script>
</body>
</html>
`;

const field = (name, label, opts = {}) => {
  const tag = opts.tag || 'input';
  const cls = tag === 'textarea' ? 'textarea' : tag === 'select' ? 'select' : 'input';
  const attrs = [
    `id="${name}"`, `name="${name}"`,
    opts.type ? `type="${opts.type}"` : '',
    opts.placeholder ? `placeholder="${opts.placeholder}"` : '',
    opts.min ? `min="${opts.min}"` : '',
    opts.value ? `value="${opts.value}"` : '',
    opts.required === false ? '' : 'required'
  ].filter(Boolean).join(' ');
  const inner = opts.options ? opts.options.map(o => `<option value="${o}">${o}</option>`).join('') : '';
  const control = tag === 'input'
    ? `<input class="${cls}" ${attrs}>`
    : `<${tag} class="${cls}" ${attrs}>${inner}</${tag}>`;
  return `
        <div class="form-group${opts.full ? ' form-group--full' : ''}">
          <label class="form-label" for="${name}">${label}${opts.required === false ? '' : ' <span class="required">*</span>'}</label>
          ${control}
          <span class="field-error" data-error-for="${name}" aria-live="polite"></span>
        </div>`;
};

const heading = (title, sub) => `
    <div class="page-heading">
      <div><h1>${title}</h1><p>${sub}</p></div>
    </div>`;

const pages = {};

/* ------------------------------------------------------------------ HOME */
pages['index.html'] = shell({
  title: 'Welcome', page: 'home', active: 'home',
  content: `
  <section class="hero">
    <div class="hero__inner">
      <span class="hero__badge">FACET &middot; Davao Oriental State University</span>
      <h1 class="hero__title">Appointment <span>Consultation</span> made simple.</h1>
      <p class="hero__lead">Request a consultation with a FACET faculty member, track your appointment, and join the on-campus queue without standing in line.</p>
      <div class="hero__actions">
        <a class="btn btn--primary btn--lg" href="appointment-booking.html">Book an appointment</a>
        <a class="btn btn--outline btn--lg" href="how-to-use.html">Watch the guide</a>
        <a class="btn btn--secondary btn--lg" href="queue.html">View public queue</a>
      </div>
      <div class="hero__stats">
        <div class="stat-card"><span class="stat-card__label">Faculty available</span><span class="stat-card__value" id="heroFacultyCount">&mdash;</span></div>
        <div class="stat-card"><span class="stat-card__label">Appointments today</span><span class="stat-card__value" id="heroTodayCount">&mdash;</span></div>
        <div class="stat-card"><span class="stat-card__label">Now serving</span><span class="stat-card__value" id="heroQueueNumber">&mdash;</span></div>
      </div>
    </div>
  </section>
  <section class="section section--surface">
    <div class="section__inner">
      <span class="section__label">Built for FACET</span>
      <h2 class="section__title">One system, three portals</h2>
      <p class="section__lead">Students, faculty and secretaries see the same familiar FACET interface with only the tools they need.</p>
      <div class="feature-grid">
        <article class="feature"><div class="feature__icon" aria-hidden="true">🎓</div><h3>Student portal</h3><p>Book a consultation, check its status, and check in on the day of your appointment.</p></article>
        <article class="feature"><div class="feature__icon" aria-hidden="true">👩‍🏫</div><h3>Faculty portal</h3><p>Publish availability and review appointments assigned to you.</p></article>
        <article class="feature"><div class="feature__icon" aria-hidden="true">🗂️</div><h3>Secretary portal</h3><p>Approve requests, manage the physical queue, and generate reports.</p></article>
      </div>
    </div>
  </section>
  <section class="section section--warm">
    <div class="section__inner">
      <span class="section__label">How it works</span>
      <h2 class="section__title">From request to consultation</h2>
      <div class="step-list">
        <div class="step"><div class="step__number">1</div><h4>Submit a request</h4><p>Choose a faculty member, date and concern.</p></div>
        <div class="step"><div class="step__number">2</div><h4>Wait for approval</h4><p>The secretary reviews and approves your request.</p></div>
        <div class="step"><div class="step__number">3</div><h4>Check in</h4><p>On the appointment date, check in to receive a queue number.</p></div>
        <div class="step"><div class="step__number">4</div><h4>Get consulted</h4><p>Watch the queue board and proceed when your number is called.</p></div>
      </div>
    </div>
  </section>
  <section class="section section--surface">
    <div class="section__inner">
      <div class="cta-band">
        <div><h2>Ready to begin?</h2><p>New here? Create an account in less than a minute.</p></div>
        <div class="hero__actions"><a class="btn btn--primary" href="register.html">Create account</a><a class="btn btn--secondary" href="user-guide.html">Read the user guide</a></div>
      </div>
    </div>
  </section>`
});

/* --------------------------------------------------------------- LOGIN */
pages['login.html'] = shell({
  title: 'Sign in', page: 'login',
  content: `
  <div class="auth-page">
    <section class="auth-card" aria-labelledby="loginTitle">
      <img class="auth-card__logo" src="assets/facet-logo.png" alt="FACET logo">
      <h1 id="loginTitle">Welcome back</h1>
      <p class="auth-card__sub">Sign in to your FACET account</p>
      <div class="alert alert--error is-hidden" id="formAlert" role="alert"></div>
      <form id="loginForm" novalidate>
        ${field('email', 'Email address', { type: 'email', placeholder: 'you@dorsu.edu.ph' })}
        ${field('password', 'Password', { type: 'password', placeholder: 'Enter your password' })}
        <div class="form-actions"><button class="btn btn--primary btn--block" type="submit" id="loginSubmit">Sign in</button></div>
      </form>
      <p class="auth-card__switch">No account yet? <a href="register.html">Create one</a></p>
      <div class="role-hint"><span>Student</span><span>Faculty</span><span>Secretary</span></div>
    </section>
  </div>`
});

/* ------------------------------------------------------------ REGISTER */
pages['register.html'] = shell({
  title: 'Create account', page: 'register',
  content: `
  <div class="auth-page">
    <section class="auth-card" aria-labelledby="registerTitle">
      <img class="auth-card__logo" src="assets/facet-logo.png" alt="FACET logo">
      <h1 id="registerTitle">Create an account</h1>
      <p class="auth-card__sub">One account for every FACET service</p>
      <div class="alert alert--error is-hidden" id="formAlert" role="alert"></div>
      <form id="registerForm" novalidate>
        ${field('fullName', 'Full name', { placeholder: 'Juan D. Cruz' })}
        ${field('email', 'Email address', { type: 'email', placeholder: 'you@dorsu.edu.ph' })}
        ${field('studentId', 'Student / employee ID', { placeholder: '2026-0001' })}
        ${field('role', 'I am a', { tag: 'select', options: ['student', 'faculty', 'secretary'], required: false })}
        ${field('password', 'Password', { type: 'password', placeholder: 'At least 8 characters' })}
        ${field('confirmPassword', 'Confirm password', { type: 'password', placeholder: 'Repeat your password' })}
        <div class="form-actions"><button class="btn btn--primary btn--block" type="submit" id="registerSubmit">Create account</button></div>
      </form>
      <p class="auth-card__switch">Already registered? <a href="login.html">Sign in</a></p>
    </section>
  </div>`
});

/* ------------------------------------------------------ STUDENT DASHBOARD */
pages['student-dashboard.html'] = shell({
  title: 'Student dashboard', page: 'student-dashboard', role: 'student', active: 'dashboard',
  content: `
  ${heading('My dashboard', 'A quick look at your FACET appointments')}
  <div class="grid grid--4" style="margin-bottom:var(--space-6)">
    <div class="stat-card"><span class="stat-card__label">Total requests</span><span class="stat-card__value" id="statTotal">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Pending</span><span class="stat-card__value" id="statPending">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Approved</span><span class="stat-card__value" id="statApproved">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Checked in</span><span class="stat-card__value" id="statCheckedIn">0</span></div>
  </div>
  <div class="dashboard-grid">
    <section class="card" id="my-appointments">
      <div class="card__header"><h2 class="card__title">My appointments</h2><a class="btn btn--primary btn--sm" href="appointment-booking.html">New request</a></div>
      <div class="card__body">
        <div class="table-wrap"><table class="data-table">
          <caption>Latest requests first. Fees are shown in Philippine pesos.</caption>
          <thead><tr><th>Faculty / Office</th><th>Date</th><th>Concern</th><th>Status</th><th>Queue</th><th>Actions</th></tr></thead>
          <tbody id="appointmentsTbody"><tr><td colspan="6" class="data-table__empty">Loading appointments&hellip;</td></tr></tbody>
        </table></div>
      </div>
    </section>
    <aside class="list-stack">
      <section class="card card--padded"><h3>Next step</h3><p class="text-muted text-small">Check in on your appointment date to receive a queue number. An approved request is not a queue number.</p><a class="btn btn--secondary btn--block" href="how-to-use.html">See the guide</a></section>
      <section class="card card--padded"><h3>Recent notifications</h3><div class="list-stack" id="recentNotifications"><p class="text-muted text-small">No notifications yet.</p></div><a class="btn btn--ghost btn--block" href="notifications.html">View all</a></section>
    </aside>
  </div>`
});

/* ---------------------------------------------------- FACULTY DASHBOARD */
pages['faculty-dashboard.html'] = shell({
  title: 'Faculty dashboard', page: 'faculty-dashboard', role: 'faculty', active: 'dashboard',
  content: `
  ${heading('My dashboard', 'Your FACET consultation schedule')}
  <div class="grid grid--4" style="margin-bottom:var(--space-6)">
    <div class="stat-card"><span class="stat-card__label">Upcoming</span><span class="stat-card__value" id="statUpcoming">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Pending review</span><span class="stat-card__value" id="statPending">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Completed</span><span class="stat-card__value" id="statCompleted">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Open slots</span><span class="stat-card__value" id="statSlots">0</span></div>
  </div>
  <div class="dashboard-grid">
    <section class="card">
      <div class="card__header"><h2 class="card__title">Consultations assigned to me</h2><a class="btn btn--secondary btn--sm" href="availability.html">Manage availability</a></div>
      <div class="card__body"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Student</th><th>Date &amp; time</th><th>Concern</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody id="appointmentsTbody"><tr><td colspan="5" class="data-table__empty">Loading appointments&hellip;</td></tr></tbody>
      </table></div></div>
    </section>
    <aside class="list-stack">
      <section class="card card--padded"><h3>This week</h3><div id="upcomingList"><p class="text-muted text-small">No scheduled consultations.</p></div></section>
      <section class="card card--padded"><h3>Profile</h3><p class="text-muted text-small" id="facultyProfileHint">Keep your directory details current.</p><a class="btn btn--secondary btn--block" href="faculty-profile.html?id=1">Open profile</a></section>
    </aside>
  </div>`
});

/* -------------------------------------------------- SECRETARY DASHBOARD */
pages['secretary-dashboard.html'] = shell({
  title: 'Secretary dashboard', page: 'secretary-dashboard', role: 'secretary', active: 'dashboard',
  content: `
  ${heading('My dashboard', 'Appointment and queue overview for FACET')}
  <div class="grid grid--4" style="margin-bottom:var(--space-6)">
    <div class="stat-card"><span class="stat-card__label">Total requests</span><span class="stat-card__value" id="statTotal">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Pending</span><span class="stat-card__value" id="statPending">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Approved</span><span class="stat-card__value" id="statApproved">0</span></div>
    <div class="stat-card"><span class="stat-card__label">Waiting in queue</span><span class="stat-card__value" id="statWaiting">0</span></div>
  </div>
  <div class="dashboard-grid">
    <section class="card">
      <div class="card__header"><h2 class="card__title">Pending requests</h2><a class="btn btn--primary btn--sm" href="appointment-management.html">Manage all</a></div>
      <div class="card__body"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Student</th><th>Faculty / Office</th><th>Date</th><th>Concern</th><th>Actions</th></tr></thead>
        <tbody id="appointmentsTbody"><tr><td colspan="5" class="data-table__empty">Loading appointments&hellip;</td></tr></tbody>
      </table></div></div>
    </section>
    <aside class="list-stack">
      <section class="card card--padded"><h3>Live queue</h3><p class="text-muted text-small" id="queueHint">No one is being served.</p><a class="btn btn--secondary btn--block" href="queue.html">Open queue board</a></section>
      <section class="card card--padded"><h3>Reports</h3><p class="text-muted text-small">Export a summary grouped by office.</p><a class="btn btn--secondary btn--block" href="reports.html">View reports</a></section>
    </aside>
  </div>`
});

/* ------------------------------------------------------- BOOK APPOINTMENT */
pages['appointment-booking.html'] = shell({
  title: 'Book an appointment', page: 'appointment-booking', role: 'student', active: 'booking',
  content: `
  ${heading('Book an appointment', 'Request a consultation with a FACET faculty member')}
  <div class="detail-grid">
    <section class="card">
      <div class="card__header"><h2 class="card__title">Appointment details</h2><span class="badge badge--neutral">Step 1 of 1</span></div>
      <div class="card__body">
        <div class="alert alert--success is-hidden" id="formSuccess" role="status"></div>
        <div class="alert alert--error is-hidden" id="formAlert" role="alert"></div>
        <form id="bookingForm" novalidate>
          <div class="form-grid">
            ${field('studentName', 'Full name', { placeholder: 'Juan D. Cruz' })}
            ${field('studentId', 'Student ID', { placeholder: '2026-0001' })}
            ${field('courseYear', 'Course &amp; year', { placeholder: 'BSCS 3rd year', required: false })}
            ${field('email', 'Email address', { type: 'email', placeholder: 'you@dorsu.edu.ph' })}
            ${field('facultyId', 'Faculty member', { tag: 'select', options: ['Loading faculty…'], required: false })}
            ${field('office', 'Office', { tag: 'select', options: ['Faculty of Computing, Engineering, and Technology (FACET)'], required: false })}
            ${field('date', 'Preferred date', { type: 'date' })}
            ${field('time', 'Preferred time', { type: 'time' })}
            ${field('concern', 'Concern', { tag: 'textarea', full: true, placeholder: 'Briefly describe what you would like to discuss.' })}
          </div>
          <div class="form-actions">
            <button class="btn btn--primary" type="submit" id="submitBooking">Submit request</button>
            <button class="btn btn--cancel" type="reset">Clear form</button>
          </div>
        </form>
      </div>
    </section>
    <aside class="list-stack">
      <section class="card card--padded"><h3>Service fee</h3><p class="stat-card__value" id="serviceFeePreview">&#8369;0.00</p><p class="text-muted text-small">Consultations are currently free. The formatted amount appears on your receipt and in reports.</p></section>
      <section class="card card--padded"><h3>Before you submit</h3><p class="text-muted text-small">Requests are reviewed by the secretary. You will receive a queue number only after checking in on the appointment date.</p></section>
      <section class="card card--padded"><h3>Need help?</h3><a class="btn btn--secondary btn--block" href="how-to-use.html">Watch the tutorial</a></section>
    </aside>
  </div>`
});

/* ------------------------------------------------ APPOINTMENT MANAGEMENT */
pages['appointment-management.html'] = shell({
  title: 'Manage appointments', page: 'appointment-management', role: 'secretary', active: 'appointments',
  content: `
  ${heading('Manage appointments', 'Review requests and update appointment status')}
  <section class="card">
    <div class="card__header">
      <h2 class="card__title">All requests</h2>
      <div class="header-actions">
        <input class="input" id="searchInput" type="search" placeholder="Search student or office" aria-label="Search appointments" style="width:min(260px,50vw)">
        <button class="btn btn--secondary btn--sm" type="button" id="refreshAppointments">Refresh</button>
      </div>
    </div>
    <div class="card__body">
      <div class="tutorial-tabs" id="statusFilters" role="group" aria-label="Filter by status">
        <button class="tutorial-tab is-active" type="button" data-filter="All">All</button>
        <button class="tutorial-tab" type="button" data-filter="Pending">Pending</button>
        <button class="tutorial-tab" type="button" data-filter="Approved">Approved</button>
        <button class="tutorial-tab" type="button" data-filter="Declined">Declined</button>
      </div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>#</th><th>Student</th><th>Faculty / Office</th><th>Date &amp; time</th><th>Concern</th><th>Fee</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody id="appointmentsTbody"><tr><td colspan="8" class="data-table__empty">Loading appointments&hellip;</td></tr></tbody>
      </table></div>
    </div>
  </section>
  <div class="modal" id="deleteModal" role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle">
    <div class="modal__dialog">
      <div class="modal__header"><h2 class="modal__title" id="deleteModalTitle">Delete appointment</h2><button class="btn btn--ghost btn--sm" type="button" data-close-modal aria-label="Close">&times;</button></div>
      <div class="modal__body"><p id="deleteModalText">Are you sure you want to delete this appointment?</p></div>
      <div class="modal__footer"><button class="btn btn--cancel" type="button" data-close-modal>Cancel</button><button class="btn btn--danger" type="button" id="confirmDelete">Delete</button></div>
    </div>
  </div>`
});

/* -------------------------------------------------------------- AVAILABILITY */
pages['availability.html'] = shell({
  title: 'Manage availability', page: 'availability', role: 'faculty', active: 'availability',
  content: `
  ${heading('Manage availability', 'Publish the consultation slots students can book')}
  <div class="detail-grid">
    <section class="card">
      <div class="card__header"><h2 class="card__title">Open slots</h2><span class="badge badge--neutral" id="slotCount">0 slots</span></div>
      <div class="card__body"><div class="slot-grid" id="availabilityGrid"><p class="text-muted">Loading availability&hellip;</p></div></div>
    </section>
    <aside class="card card--padded">
      <h3>Add a slot</h3>
      <div class="alert alert--error is-hidden" id="formAlert" role="alert"></div>
      <form id="availabilityForm" novalidate>
        ${field('date', 'Date', { type: 'date' })}
        ${field('startTime', 'From', { type: 'time' })}
        ${field('endTime', 'To', { type: 'time' })}
        ${field('maxSlots', 'Number of slots', { type: 'number', min: '1', required: false })}
        <div class="form-actions"><button class="btn btn--primary btn--block" type="submit">Add slot</button></div>
      </form>
    </aside>
  </div>`
});

/* -------------------------------------------------------- FACULTY DIRECTORY */
pages['faculty-directory.html'] = shell({
  title: 'Faculty directory', page: 'faculty-directory', role: '', active: 'directory',
  content: `
  ${heading('Faculty directory', 'Find the right person to consult')}
  <section class="card">
    <div class="card__header"><h2 class="card__title">FACET faculty</h2><input class="input" type="search" id="facultySearch" placeholder="Search by name or department" aria-label="Search faculty" style="width:min(300px,60vw)"></div>
    <div class="card__body"><div class="table-wrap"><table class="data-table">
      <thead><tr><th>Name</th><th>Department</th><th>Office</th><th>Expertise</th><th>Status</th><th>Action</th></tr></thead>
      <tbody id="facultyTbody"><tr><td colspan="6" class="data-table__empty">Loading faculty&hellip;</td></tr></tbody>
    </table></div></div>
  </section>`
});

/* --------------------------------------------------------- FACULTY PROFILE */
pages['faculty-profile.html'] = shell({
  title: 'Faculty profile', page: 'faculty-profile', role: 'faculty', active: 'profile',
  content: `
  <div class="breadcrumb"><a href="faculty-directory.html">Faculty directory</a><span>/</span><span>Profile</span></div>
  <section class="profile-head">
    <div class="profile-head__avatar" aria-hidden="true">F</div>
    <div><h1 id="profileName">Faculty member</h1><p id="profileRole">Faculty &middot; FACET</p></div>
  </section>
  <div class="detail-grid">
    <section class="card card--padded">
      <h2>About</h2>
      <p class="text-muted" id="profileBio">Load a faculty profile from the directory to see their details here.</p>
      <h3>Consultation hours</h3>
      <div class="slot-grid" id="profileSlots"><p class="text-muted text-small">No published slots.</p></div>
    </section>
    <aside class="card card--padded">
      <h3>Contact</h3>
      <dl class="detail-list">
        <div class="detail-item"><dt>Email</dt><dd id="profileEmail">&mdash;</dd></div>
        <div class="detail-item"><dt>Department</dt><dd id="profileDepartment">&mdash;</dd></div>
        <div class="detail-item"><dt>Office</dt><dd id="profileOffice">&mdash;</dd></div>
        <div class="detail-item"><dt>Status</dt><dd id="profileStatus">&mdash;</dd></div>
      </dl>
      <a class="btn btn--primary btn--block" href="appointment-booking.html">Book a consultation</a>
    </aside>
  </div>`
});

/* ------------------------------------------------------------------ QUEUE */
pages['queue.html'] = shell({
  title: 'Queue management', page: 'queue', role: '', active: 'queue',
  content: `
  ${heading('FACET queue', 'Public display with secretary controls')}
  <div class="queue-board card">
    <div class="queue-board__head">
      <div><strong>Faculty of Computing, Engineering, and Technology (FACET)</strong><p class="text-muted text-small" id="queueClock">&nbsp;</p></div>
      <label class="form-label" for="queueOffice">Office</label>
      <select class="select" id="queueOffice" style="width:min(340px,100%)"><option>Faculty of Computing, Engineering, and Technology (FACET)</option></select>
    </div>
    <div class="queue-board__body">
      <div class="queue-board__label">Now serving</div>
      <div class="queue-board__number" id="queueNumber">&mdash;</div>
      <div class="queue-board__student" id="queueStudent">Please wait for your number.</div>
      <div class="queue-board__counter" id="queueCounter"></div>
    </div>
    <div class="queue-board__next"><strong>Next in line</strong><div id="nextNumbers"><span class="queue-chip">No waiting students</span></div></div>
  </div>
  <div class="card card--padded" style="margin-top:var(--space-5)">
    <h2>Secretary controls</h2>
    <p class="text-muted text-small">Calling the next student moves them to &ldquo;Serving&rdquo;. Completing the transaction frees the counter.</p>
    <div class="form-actions">
      <button class="btn btn--primary" type="button" id="callNextBtn">Call next student</button>
      <button class="btn btn--secondary" type="button" id="completeBtn">Complete transaction</button>
      <button class="btn btn--cancel" type="button" id="refreshQueueBtn">Refresh display</button>
    </div>
  </div>`
});

/* ----------------------------------------------------------- NOTIFICATIONS */
pages['notifications.html'] = shell({
  title: 'Notifications', page: 'notifications', role: 'student', active: 'notifications',
  content: `
  ${heading('Notifications', 'Updates about your FACET appointments')}
  <section class="card">
    <div class="card__header"><h2 class="card__title">All notifications</h2><button class="btn btn--secondary btn--sm" type="button" id="markAllRead">Mark all as read</button></div>
    <div class="card__body"><div class="list-stack" id="notificationsList"><p class="text-muted">Loading notifications&hellip;</p></div></div>
  </section>`
});

/* ---------------------------------------------------------------- REPORTS */
pages['reports.html'] = shell({
  title: 'Reports', page: 'reports', role: 'secretary', active: 'reports',
  content: `
  ${heading('Reports', 'Appointment counts grouped by office')}
  <div class="report-summary" id="reportSummary">
    <div class="stat-card report-summary__item"><span class="stat-card__label">Total requests</span><span class="stat-card__value" id="reportTotal">0</span></div>
    <div class="stat-card report-summary__item"><span class="stat-card__label">Total fees</span><span class="stat-card__value" id="reportFees">&#8369;0.00</span></div>
  </div>
  <section class="card">
    <div class="card__header"><h2 class="card__title">Summary by office</h2><button class="btn btn--secondary btn--sm" type="button" id="downloadReport">Download CSV</button></div>
    <div class="card__body"><div class="table-wrap"><table class="data-table">
      <thead><tr><th>Office</th><th>Pending</th><th>Approved</th><th>Declined</th><th>Completed</th><th>Total</th></tr></thead>
      <tbody id="reportTbody"><tr><td colspan="6" class="data-table__empty">Loading report&hellip;</td></tr></tbody>
    </table></div><p class="report-note">Fees are formatted with <code>Intl.NumberFormat</code> using the Philippine peso.</p></div>
  </section>`
});

/* ------------------------------------------------------------ HOW TO USE */
const tutorialVideo = (id, title, desc) => `
      <article class="video-card">
        <div class="video-container">
          <video controls preload="metadata" poster="assets/facet-logo.png" aria-label="${title}">
            <source src="assets/video/facet-overview.mp4" type="video/mp4">
            <track kind="captions" src="assets/video/facet-overview.vtt" srclang="en" label="English" default>
            Your browser does not support HTML5 video. Read the <a href="user-guide.html">written guide</a> instead.
          </video>
        </div>
        <div class="video-card__body"><h3 class="video-card__title">${title}</h3><p class="video-card__desc">${desc}</p></div>
        <div class="video-card__footer"><a class="btn btn--primary btn--sm" href="user-guide.html">Open written guide</a><span class="text-muted text-small">Captions: English</span></div>
      </article>`;

pages['how-to-use.html'] = shell({
  title: 'How to use FACET', page: 'how-to-use', active: 'tutorial',
  content: `
  ${heading('How to use FACET', 'Short video tutorials for every portal')}
  <div class="alert alert--info">The demo clip is a placeholder. Replace <code>assets/video/facet-overview.mp4</code> with your recorded walkthrough; captions are already provided.</div>
  <div class="tutorial-tabs" role="tablist" aria-label="Tutorial role">
    <button class="tutorial-tab is-active" type="button" role="tab" aria-selected="true" data-tutorial="student">For students</button>
    <button class="tutorial-tab" type="button" role="tab" aria-selected="false" data-tutorial="faculty">For faculty</button>
    <button class="tutorial-tab" type="button" role="tab" aria-selected="false" data-tutorial="secretary">For secretaries</button>
  </div>
  <section class="card card--padded" style="margin-bottom:var(--space-5)">
    <h3>Audio overview</h3>
    <p class="text-muted text-small">Short narrated introduction with synchronized captions.</p>
    <audio controls preload="metadata" aria-label="FACET audio overview">
      <source src="assets/video/facet-overview.wav" type="audio/wav">
      <track kind="captions" src="assets/video/facet-overview.vtt" srclang="en" label="English" default>
      Your browser does not support HTML5 audio.
    </audio>
  </section>
  <section class="tutorial-panel is-active" id="tutorial-student" role="tabpanel">
    <div class="tutorial-layout">
      ${tutorialVideo('studentVideo', 'Booking and checking in', 'Create a request, receive approval, then check in on the day of your consultation to get a queue number.')}
      <div class="card card--padded"><h3>Steps</h3><div class="guide-list">
        <div class="guide-step"><span class="guide-step__num">1</span><div><h4>Create your account</h4><p>Register with your school email and sign in.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">2</span><div><h4>Book a slot</h4><p>Pick a faculty member, date, time and concern.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">3</span><div><h4>Check in</h4><p>Open your dashboard on the appointment date and check in.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">4</span><div><h4>Watch the board</h4><p>Proceed to the counter when your queue number is called.</p></div></div>
      </div></div>
    </div>
  </section>
  <section class="tutorial-panel" id="tutorial-faculty" role="tabpanel">
    <div class="tutorial-layout">
      ${tutorialVideo('facultyVideo', 'Managing your availability', 'Publish consultation slots and review the appointments assigned to you.')}
      <div class="card card--padded"><h3>Steps</h3><div class="guide-list">
        <div class="guide-step"><span class="guide-step__num">1</span><div><h4>Open availability</h4><p>Add the date, time range and number of slots.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">2</span><div><h4>Review requests</h4><p>Check the appointments assigned to you each day.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">3</span><div><h4>Update your profile</h4><p>Keep your directory details accurate for students.</p></div></div>
      </div></div>
    </div>
  </section>
  <section class="tutorial-panel" id="tutorial-secretary" role="tabpanel">
    <div class="tutorial-layout">
      ${tutorialVideo('secretaryVideo', 'Approving requests and running the queue', 'Approve appointments, call the next student, and export reports.')}
      <div class="guide-step" style="display:block"><div class="guide-list">
        <div class="guide-step"><span class="guide-step__num">1</span><div><h4>Review pending requests</h4><p>Approve or decline each booking.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">2</span><div><h4>Call the next student</h4><p>Use the queue board to announce the next number.</p></div></div>
        <div class="guide-step"><span class="guide-step__num">3</span><div><h4>Complete and report</h4><p>Close the transaction and export the office summary.</p></div></div>
      </div></div>
    </div>
  </section>`
});

/* ------------------------------------------------------------ USER GUIDE */
pages['user-guide.html'] = shell({
  title: 'User guide', page: 'user-guide', active: 'tutorial',
  content: `
  ${heading('FACET user guide', 'Everything you need, in writing')}
  <div class="dashboard-grid--equal grid">
    <section class="card card--padded">
      <span class="section__label">Students</span><h2>Booking a consultation</h2>
      <ol><li>Register or sign in.</li><li>Open <a href="appointment-booking.html">Book an appointment</a>.</li><li>Complete every required field; inline errors explain what needs fixing.</li><li>Submit and wait for the secretary&rsquo;s decision.</li><li>On the appointment date, check in from your dashboard to receive a queue number.</li></ol>
    </section>
    <section class="card card--padded">
      <span class="section__label">Students</span><h2>Understanding statuses</h2>
      <p><span class="badge badge--pending">Pending</span> awaiting review.</p>
      <p><span class="badge badge--approved">Approved</span> confirmed, not yet checked in.</p>
      <p><span class="badge badge--declined">Declined</span> not scheduled.</p>
      <p><span class="badge badge--serving">Serving</span> your number is being called.</p>
      <p><span class="badge badge--completed">Completed</span> consultation finished.</p>
    </section>
    <section class="card card--padded">
      <span class="section__label">Faculty</span><h2>Availability and profile</h2>
      <ol><li>Open <a href="availability.html">Manage availability</a> and add a date, time range and slot count.</li><li>Review assigned appointments from your dashboard.</li><li>Update your <a href="faculty-profile.html?id=1">profile</a> so students can find you.</li></ol>
    </section>
    <section class="card card--padded">
      <span class="section__label">Secretaries</span><h2>Queue and reports</h2>
      <ol><li>Approve or decline requests in <a href="appointment-management.html">Manage appointments</a>.</li><li>Use <a href="queue.html">Queue management</a> to call and complete students.</li><li>Export the office summary from <a href="reports.html">Reports</a>.</li></ol>
    </section>
  </div>`
});

for (const [file, html] of Object.entries(pages)) {
  fs.writeFileSync(path.join(OUT, file), html, 'utf8');
  console.log(`generated client/${file}`);
}
console.log(`Done: ${Object.keys(pages).length} pages.`);
