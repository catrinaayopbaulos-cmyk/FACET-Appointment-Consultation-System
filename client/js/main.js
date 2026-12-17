/**
 * FACET Appointment Consultation System
 * main.js - single ES module entry point loaded by every page.
 *
 * A1: responsive navigation and shared DOM helpers.
 * A2: Intl formatting helpers (logic.js).
 * A3: boot the MVC controller with a gateway.
 * A5/A6: the gateway becomes the REST API backed by MySQL.
 */

import { controller } from './modules/controller.js';
import { demoGateway } from './modules/demo-gateway.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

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

// Until Activity 5 the demo gateway supplies data. The ?demo=1 flag keeps
// this offline preview available after the REST gateway becomes the default.
controller.init(demoGateway);
