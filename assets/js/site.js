/*! FMS Projects | (c) 2026 FMS Projects */
/* One clock for everything that moves, the switch that stops it, and the menu.

     FmsWeb.run(element, (step, now) => { ... });   // every frame while the element is near the screen
     FmsWeb.spring(from, { stiff, damp });          // spring.to(value), spring.step(seconds), spring.now */
(() => {
  'use strict';
  const web = window.FmsWeb;
  const root = document.documentElement;
  const jobs = new Set();
  let frame = 0;
  let last = 0;

  const loop = now => {
    const step = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    frame = 0;
    let busy = false;
    for (const job of jobs) {
      if (!job.near) continue;
      busy = job.work(step, now / 1000) !== false || busy;
    }
    if (busy && !document.hidden) wake();
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(loop);
  };
  const sight = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) for (const job of jobs) if (job.element === target) job.near = isIntersecting;
    wake();
  }, { rootMargin: '8%' });

  /* work returns false when it has come to rest. FmsWeb.wake() starts it again. */
  web.run = (element, work) => {
    const job = { element, work, near: false };
    jobs.add(job);
    sight.observe(element);
    return job;
  };
  web.wake = wake;
  web.spring = (value, { stiff = 170, damp = 24 } = {}) => ({
    now: value, aim: value, speed: 0,
    to(next) {
      this.aim = next;
      wake();
    },
    set(next) {
      this.now = this.aim = next;
      this.speed = 0;
    },
    step(seconds) {
      if (!web.moving) this.set(this.aim);
      for (let rest = seconds; rest > 0; rest -= 0.008) {
        const part = Math.min(rest, 0.008);
        this.speed += ((this.aim - this.now) * stiff - this.speed * damp) * part;
        this.now += this.speed * part;
      }
      if (Math.abs(this.aim - this.now) < 0.0005 && Math.abs(this.speed) < 0.0005) this.set(this.aim);
      return this.now;
    },
    get resting() {
      return this.now === this.aim && this.speed === 0;
    },
  });
  web.mix = (a, b, t) => a + (b - a) * t;
  web.hold = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  document.addEventListener('visibilitychange', wake);

  /* ---------- the switch ---------- */
  const say = () => {
    for (const button of document.querySelectorAll('[data-motion-switch]')) {
      button.querySelector('span').textContent = web.moving ? 'Hentikan gerak' : 'Jalankan gerak';
      const icon = button.querySelector('path');
      icon?.setAttribute('d', web.moving ? 'M4 3h3.6v12H4zM10.4 3H14v12h-3.6z' : 'M5 2.6v12.8L15.4 9z');
      button.disabled = web.calm; // the device already asked for no motion
      button.title = web.calm ? 'Mengikuti setelan perangkatmu' : '';
    }
    wake();
  };
  root.addEventListener('fms:settle', say);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-motion-switch]')) web.moving = !web.moving;
  });
  say();

  /* ---------- the menu ---------- */
  const menu = document.querySelector('.fms-web-menu');
  let opener = null;
  document.addEventListener('click', event => {
    const open = event.target.closest('[data-menu-open]');
    if (open) {
      opener = open;
      menu.showModal();
    }
    if (event.target.closest('[data-menu-close]') || event.target.closest('.fms-web-menu a')) menu.close();
  });
  menu.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  /* The pill steps aside while somebody scrolls down and comes back on the way up. At the top the header has the menu. */
  const pill = document.querySelector('.fms-web-pill');
  if (pill) {
    let before = scrollY;
    const step = () => {
      const down = scrollY - before;
      if (scrollY < innerHeight * 0.5 || scrollY > root.scrollHeight - innerHeight - 60) pill.dataset.away = '';
      else if (down > 6) pill.dataset.away = '';
      else if (down < -6) delete pill.dataset.away;
      before = scrollY;
    };
    addEventListener('scroll', step, { passive: true });
    step();
  }
})();
