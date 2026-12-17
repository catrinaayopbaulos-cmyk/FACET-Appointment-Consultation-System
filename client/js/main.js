/**
 * FACET Appointment Consultation System
 * main.js - ES module entry point loaded with <script type="module">.
 *
 * Activity 1: semantic pages, responsive navigation, ES6+ syntax.
 * Activity 2: imports pure rules from logic.js, catches ValidationError with
 * try/catch, and formats money/dates with Intl. Activity 3 adds the controller.
 */

import {
  ValidationError,
  validateAppointment,
  validateRegistration,
  validateLogin,
  validateAvailability,
  formatCurrencyPHP,
  SERVICE_FEE_PHP
} from './modules/logic.js';

// --- Shared DOM helpers ----------------------------------------------------
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function showToast(message, kind = 'info') {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast is-visible${kind === 'success' ? ' toast--success' : ''}${kind === 'error' ? ' toast--error' : ''}`;
  window.setTimeout(() => toast.classList.remove('is-visible'), 3500);
}

export function setFieldError(name, message) {
  const slot = $(`[data-error-for="${name}"]`);
  const control = document.getElementById(name);
  if (slot) slot.textContent = message;
  if (control) {
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
  }
}

export function clearFieldErrors(form) {
  $$('[data-error-for]', form).forEach(slot => { slot.textContent = ''; });
  $$('[aria-invalid]', form).forEach(control => control.removeAttribute('aria-invalid'));
}

// --- Activity 2: pure-rule driven prevalidation ----------------------------
const FORM_RULES = {
  bookingForm: values => validateAppointment(values, new Date()),
  registerForm: values => validateRegistration(values),
  loginForm: values => validateLogin(values),
  availabilityForm: values => validateAvailability(values, new Date())
};

function wireValidatedForms() {
  for (const [formId, rule] of Object.entries(FORM_RULES)) {
    const form = document.getElementById(formId);
    if (!form) continue;

    form.addEventListener('submit', event => {
      event.preventDefault();
      clearFieldErrors(form);
      const values = Object.fromEntries(new FormData(form));

      try {
        const validated = rule(values);
        form.dataset.validated = JSON.stringify(validated);
        showToast('All fields look good. Connecting to the server in Activity 5.', 'success');
      } catch (error) {
        if (error instanceof ValidationError) {
          setFieldError(error.field, error.message);
          document.getElementById(error.field)?.focus();
          showToast(error.message, 'error');
        } else {
          showToast('Something went wrong while checking this form.', 'error');
        }
      }
    });
  }
}

// --- Activity 2: Intl formatting on the page ------------------------------
function wireFormatting() {
  $$('[data-currency]').forEach(el => {
    el.textContent = formatCurrencyPHP(el.dataset.currency);
  });
  const preview = $('#serviceFeePreview');
  if (preview) preview.textContent = formatCurrencyPHP(SERVICE_FEE_PHP);
}

// --- Page shell behaviour --------------------------------------------------
function wireNavigation() {
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  const toggle = $('#menuToggle');
  const nav = $('#topNav');
  toggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

wireNavigation();
wireValidatedForms();
wireFormatting();
