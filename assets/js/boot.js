/*! FMS Projects | (c) 2026 FMS Projects */
/* Runs before the first paint: is motion wanted, and is there room for the pinned day? */
(() => {
  'use strict';
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const room = matchMedia('(min-width: 960px) and (min-height: 560px)');
  let off = false;
  try {
    off = localStorage.getItem('fms-web-motion') === 'off';
  } catch {
    // Storage can be closed in a private window. Then motion simply follows the device.
  }
  const settle = () => {
    root.dataset.motion = calm.matches || off ? 'off' : 'on';
    root.classList.toggle('is-day', room.matches && root.dataset.motion === 'on');
    root.dispatchEvent(new CustomEvent('fms:settle'));
  };
  root.classList.add('is-live');
  window.FmsWeb = {
    get moving() {
      return root.dataset.motion === 'on';
    },
    set moving(value) {
      off = !value;
      try {
        localStorage.setItem('fms-web-motion', value ? 'on' : 'off');
      } catch {
        // The choice then lasts until the page is closed.
      }
      settle();
    },
    get calm() {
      return calm.matches;
    },
  };
  for (const query of [calm, room]) query.addEventListener('change', settle);
  settle();
})();
