/**
 * FACET Appointment Consultation System
 * main.js - ES module entry point loaded with <script type="module">.
 *
 * Activity 1: ES6+ syntax, responsive navigation, and form prevalidation
 * with inline error messages. Later activities import logic.js (A2) and
 * the MVC controller (A3) from this same entry point.
 */

// --- Shared helpers (exported so the views can reuse them) ----------------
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

/**
 * Activity 1 prevalidation: every field with `required` must have a value and
 * email inputs must contain an @. Errors appear beside the field, and focus
 * moves to the first invalid control. Activity 2 replaces the rules with a
 * pure validation module; the DOM plumbing stays the same.
 */
export function prevalidate(form) {
  clearFieldErrors(form);
  const controls = $$('input[required], select[required], textarea[required]', form);
  const invalid = [];

  for (const control of controls) {
    const value = control.value.trim();
    const label = $(`label[for="${control.id}"]`)?.textContent.replace('*', '').trim() || control.name;

    if (!value) {
      setFieldError(control.name, `${label} is required.`);
      invalid.push(control);
      continue;
    }
    if (control.type === 'email' && !value.includes('@')) {
      setFieldError(control.name, 'Enter a valid email address.');
      invalid.push(control);
    }
  }

  invalid[0]?.focus();
  return invalid.length === 0;
}

// --- Page shell behaviour -------------------------------------------------
function wireNavigation() {
  $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  const toggle = $('#menuToggle');
  const nav = $('#topNav');
  toggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function wirePrevalidation() {
  $$('form[novalidate]').forEach(form => {
    form.addEventListener('submit', event => {
      if (!prevalidate(form)) {
        event.preventDefault();
        showToast('Please correct the highlighted fields.', 'error');
      }
    });
  });
}

wireNavigation();
wirePrevalidation();
