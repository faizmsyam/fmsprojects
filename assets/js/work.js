/*! FMS Projects | (c) 2026 FMS Projects */
/* The page of one work is a day as well: while it is scrolled, the light goes over it and the shadow of every screen turns with it.
   <figure data-shade><i class="fms-web-shade"></i> ... </figure> */
(() => {
  'use strict';
  const web = window.FmsWeb;
  const { mix, hold } = web;
  const STEPS = 60;

  /* The outline of a rounded box together with its own copy, moved along the light. */
  const outline = (w, h, r, x, y, away) => {
    const points = [];
    for (let i = 0; i < STEPS; i += 1) {
      const a = (i / STEPS) * Math.PI * 2;
      const [nx, ny] = [Math.cos(a), Math.sin(a)];
      const far = nx * x + ny * y > 0;
      const px = (nx > 0 ? w - r : r) + nx * r + (far ? x : 0);
      const py = (ny > 0 ? h - r : r) + ny * r + (far ? y : 0);
      points.push(`${(px + away).toFixed(1)}px ${py.toFixed(1)}px`);
    }
    return `polygon(${points.join(',')})`;
  };

  for (const thing of document.querySelectorAll('[data-shade]')) {
    const shade = thing.querySelector('.fms-web-shade');
    const link = thing.querySelector('a');
    const lift = web.spring(0, { stiff: 150, damp: 18 });
    let size = null;
    new ResizeObserver(() => {
      size = null;
      web.wake();
    }).observe(thing);
    if (link) {
      const set = () => lift.to(link.matches(':hover, :focus-visible') ? 1 : 0);
      for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) link.addEventListener(type, set);
    }
    web.run(thing, (step, now) => {
      size ??= { w: thing.offsetWidth, h: thing.offsetHeight, r: parseFloat(getComputedStyle(thing).borderTopLeftRadius) || 0, away: -shade.offsetLeft };
      const rect = thing.getBoundingClientRect();
      const part = web.moving ? hold((innerHeight - rect.top) / (innerHeight + rect.height)) : 0.3;
      const turn = mix(1.06, -1.06, part) + (web.moving ? Math.sin(now * 0.42) * 0.035 : 0); // the light never stands quite still
      lift.step(step);
      const long = Math.min(190, size.w * 0.5) * (0.62 + 0.38 * Math.abs(turn)) * (1 + lift.now * 0.4);
      shade.style.clipPath = outline(size.w, size.h, size.r, Math.sin(turn) * long, Math.cos(turn) * long, size.away);
      if (link) link.style.translate = `0 ${(-lift.now * 10).toFixed(2)}px`;
      return web.moving || !lift.resting;
    });
  }

  /* A row of phones that has to be pushed sideways can be pushed with the arrow keys too. */
  for (const row of document.querySelectorAll('.fms-web-work-phones ul')) {
    new ResizeObserver(() => {
      if (row.scrollWidth > row.clientWidth + 1 && getComputedStyle(row).overflowX !== 'visible') row.tabIndex = 0;
      else row.removeAttribute('tabindex');
    }).observe(row);
  }
})();
