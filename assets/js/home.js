/*! FMS Projects | (c) 2026 FMS Projects */
/* The opening, where the sun can be moved, and the pinned day behind it. */
(() => {
  'use strict';
  const web = window.FmsWeb;
  const { mix, hold } = web;
  const root = document.documentElement;
  const hero = document.querySelector('.fms-web-hero');
  const stage = hero.querySelector('.fms-web-stage');
  const shell = hero.querySelector('.fms-web-shell');
  const face = shell.querySelector('.fms-web-face');
  const header = document.querySelector('header.fms-web-top');
  const sky = hero.querySelector('.fms-web-sky');
  const path = sky.querySelector('path');
  const sun = sky.querySelector('.fms-web-sun');
  const slider = shell.querySelector('#jam');
  const digits = shell.querySelector('.fms-web-now b');
  const LAST = web.hours.length - 1;

  /* ==================== the slanted edge ==================== */
  /* As steep as the ends of the mark: two down, one to the left. It comes in from the right. */
  const edgeAt = (part, w, h) => {
    const low = w - part * (w + h / 2);
    return [low + h / 2, low]; // where it crosses the top and the bottom
  };
  const sweep = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  /* ==================== the opening ==================== */
  /* What the light does at each hour. turn: where the shadow falls, long: its length, x and up: the place of the sun. */
  const TURN = [0.46, 0.3, 0.03, -0.24, -0.44, -0.56];
  const LONG = [1.4, 1.32, 1.2, 1.3, 1.42, 1.46];
  const SUN = [[0, 0.02], [0.17, 0.62], [0.44, 1], [0.7, 0.8], [0.97, 0.02], [0.9, 0.66]];
  const PAINT = [
    { face: '#ffffff', side: '#8fa3bd', top: '#dfe7f1', shade: '#03070d' },
    { face: '#2454f5', side: '#1438b8', top: '#5b80ff', shade: '#070b18' },
    { face: '#ffffff', side: '#b9c5ff', top: '#e9edff', shade: '#0a1236' },
    { face: '#ffffff', side: '#e08a00', top: '#fff1d1', shade: '#1c1404' },
    { face: '#ffffff', side: '#ffc6bd', top: '#ffeae6', shade: '#1a0712' },
    { face: '#ffffff', side: '#8296d8', top: '#d9e2ff', shade: '#0b2046' },
  ];
  const ART = ['muslim-core', 'fms-admin', 'blau', 'dompetpro', 'kadaku', 'design-system'];
  const between = (list, at) => {
    const i = hold(Math.floor(at), 0, LAST - 1);
    const t = hold(at - i);
    return mix(list[i], list[i + 1], t * t * (3 - 2 * t));
  };

  const plaza = window.FmsPlaza?.open(hero.querySelector('canvas'));
  const colorsOf = hue => {
    const probe = Object.assign(document.createElement('i'), { hidden: true });
    probe.dataset.hour = hue;
    document.body.append(probe);
    const style = getComputedStyle(probe);
    const colors = { sky: style.getPropertyValue('--field').trim(), ground: style.getPropertyValue('--ground').trim() };
    probe.remove();
    return colors;
  };
  const fetchArt = i => new Promise(done => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = () => done(null); // the shadow then stays plain, which still tells the hour
    image.src = `assets/img/plaza/${ART[i]}.webp`;
  });

  const at = web.spring(web.first, { stiff: 90, damp: 17 }); // the hour the light stands at, 0 to 5
  const grow = web.spring(web.moving ? 0 : 1, { stiff: 26, damp: 9 }); // the shadow grows out of the mark once
  const lean = [web.spring(0, { stiff: 40, damp: 12 }), web.spring(0, { stiff: 40, damp: 12 })];
  let hour = web.first;
  let old = null; // { shell, header, started } while an edge is passing
  let box = { w: 0, h: 0, seen: 1 };
  let narrow = false;
  let dive = 0;
  let swap = () => {}; // without WebGL: puts the still picture of this hour in place

  const settleEdge = () => {
    old?.shell.remove();
    old?.header.remove();
    old = null;
    shell.style.clipPath = header.style.clipPath = '';
    if (plaza) Object.assign(plaza.state, { from: hour, to: hour, edge: 0 });
  };
  const change = next => {
    if (next === hour) return;
    settleEdge();
    if (web.moving) {
      const copy = element => {
        const twin = element.cloneNode(true);
        for (const one of [twin, ...twin.querySelectorAll('[id], [for], [name]')]) for (const name of ['id', 'for', 'name']) one.removeAttribute(name);
        twin.setAttribute('aria-hidden', 'true');
        twin.inert = true;
        element.after(twin);
        return twin;
      };
      old = { shell: copy(shell), header: copy(header), started: performance.now() };
    }
    if (plaza) Object.assign(plaza.state, { from: hour, to: next, edge: 0.0001 });
    hour = next;
    web.showHour(hour);
    swap();
    if (!web.moving) settleEdge();
  };
  const passEdge = () => {
    if (!old) return;
    const part = hold((performance.now() - old.started) / 780);
    const edge = sweep(part);
    const [high, low] = edgeAt(edge, box.w, box.h);
    const cut = (element, tall, after) => {
      const down = high - tall / 2;
      element.style.clipPath = after ? `polygon(${high}px 0, 200% 0, 200% 100%, ${down}px 100%)` : `polygon(-10% 0, ${high}px 0, ${down}px 100%, -10% 100%)`;
    };
    cut(shell, box.h, true);
    cut(old.shell, box.h, false);
    cut(header, header.offsetHeight, true);
    cut(old.header, header.offsetHeight, false);
    if (plaza) plaza.state.edge = Math.max(0.0001, edge);
    if (part === 1) settleEdge();
    return low;
  };

  /* The sun has its own path. On a small screen that is a straight line under the shadow, where a thumb is. */
  const sunAt = pos => {
    const i = hold(Math.floor(pos), 0, LAST - 1);
    const t = pos - i;
    if (narrow) return [mix(box.left, box.right, hold(pos / LAST, -0.02, 1.02)), 0];
    let [x, up] = [0, 1].map(k => mix(SUN[i][k], SUN[i + 1][k], t));
    if (i === LAST - 1) up = t < 0.5 ? mix(SUN[i][1], -0.6, t * 2) : mix(-0.6, SUN[LAST][1], t * 2 - 1); // under the horizon, back as the moon
    else up += Math.sin(hold(t) * Math.PI) * 0.09;
    return [mix(box.left, box.right, x), up];
  };
  const placeSun = pos => {
    const [x, up] = sunAt(pos);
    sun.style.transform = `translate(${x}px, ${narrow ? 32 : box.horizon - up * box.rise}px)`;
  };
  const clock = pos => {
    const i = hold(Math.floor(pos), 0, LAST - 1);
    const minutes = Math.round(mix(web.hours[i].minutes, web.hours[i + 1].minutes, hold(pos - i)));
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`;
  };

  /* ---------- the camera ---------- */
  const aimCamera = () => {
    const { state } = plaza;
    const eased = dive * dive * (3 - 2 * dive);
    const [yaw, pitch] = lean.map(one => one.now);
    const eye = narrow ? [3.4, 5, 13.6] : [3.6, 3.7, 11.2];
    const look = narrow ? [0.1, 0.9, 0] : [0.2, 1.15, 0];
    const shape = box.w / box.seen;
    const move = narrow ? [0.06, box.low] : [mix(0.5, 0.42, hold((shape - 1.3) / 0.3)), box.low];
    const back = narrow ? box.back : Math.max(1, 1.36 / shape); // a tall window needs more distance, or the mark would reach the title
    /* Scrolling down brings the camera above the shadow, which is where the first hour begins. */
    state.eye = [mix(eye[0] * back + yaw * 1.6, 0.9, eased), mix(eye[1] * back + pitch * 0.7, 6.6, eased), mix(eye[2] * back, 5.4, eased)];
    state.look = [mix(look[0], 0.9, eased), mix(look[1], 0, eased), mix(look[2], 3, eased)];
    state.move = move.map(n => mix(n, 0, eased));
    /* The lens opens by as much as the stage goes on below the fold, so the part that is seen stays the same picture. */
    state.field = 2 * Math.atan(Math.tan(narrow ? 0.36 : 0.3) * (narrow ? 1 : box.h / box.seen));
  };
  const measure = () => {
    box.w = stage.clientWidth;
    box.h = stage.clientHeight;
    narrow = !matchMedia('(min-width: 960px)').matches;
    /* Without the pinned day the stage goes on below the fold. The mark is placed in the part that is seen first. */
    box.seen = shell.clientHeight;
    const seen = box.seen / box.h;
    box.low = 1 - seen - 0.1 * seen;
    box.back = 1;
    if (plaza) {
      const before = dive;
      dive = 0;
      aimCamera();
      plaza.draw();
      if (narrow) {
        /* Between the text and the strip with the sun there is a different room on every phone: fill it. */
        const from = face.querySelector('.fms-web-lead').getBoundingClientRect().bottom - shell.getBoundingClientRect().top + 14;
        const room = shell.clientHeight - 148 - from;
        const tall = plaza.where([0, 0, 0])[1] - plaza.where([0, plaza.TALL, 0])[1];
        box.back = Math.max(0.7, tall / (room * 0.6));
        aimCamera();
        plaza.draw();
        box.low += (plaza.where([0, 0, 0])[1] - from - room * 0.62) / (box.h / 2);
        aimCamera();
        plaza.draw();
      }
      box.middle = plaza.where([0, 2, 0])[0];
      box.horizon = plaza.where([0, 0, -200])[1];
      dive = before;
    } else [box.middle, box.horizon] = [box.w * 0.7, box.seen * 0.2245];
    const reach = narrow ? 0 : Math.min(box.w * 0.215, box.w - box.middle - 60);
    [box.left, box.right] = narrow ? [box.w * 0.1, box.w * 0.9] : [box.middle - reach, box.middle + reach];
    box.rise = Math.max(20, box.horizon - 24 - sun.offsetWidth / 2);
    sky.style.setProperty('--horizon', `${box.horizon}px`);
    path.setAttribute('d', narrow ? `M${box.left} 32H${box.right}` : Array.from({ length: 45 }, (_, i) => {
      const [x, up] = sunAt((i / 44) * (LAST - 1));
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(box.horizon - up * box.rise).toFixed(1)}`;
    }).join(''));
  };

  /* ---------- one frame ---------- */
  let drawn = '';
  const show = (step, now) => {
    if (stage.clientWidth !== box.w || stage.clientHeight !== box.h) measure();
    dive = root.classList.contains('is-day') ? hold(scrollY / day.wipe) : 0;
    at.step(step);
    grow.step(step);
    for (const one of lean) one.step(step);
    const pos = mix(at.now, 0, hold((dive - 0.06) / 0.6)); // the day is wound back to its first hour
    change(hold(Math.round(pos), 0, LAST));
    passEdge();
    placeSun(pos);
    const text = clock(pos);
    if (digits.textContent !== text) digits.textContent = text;
    sky.style.opacity = shell.style.opacity = hold(1 - dive * 2.4);
    face.style.transform = dive ? `translateY(${(-dive * 26).toFixed(2)}svh)` : '';
    for (const one of [shell, sky]) one.classList.toggle('is-gone', dive > 0.4); // gone for the eye, still there for the keyboard

    if (plaza) {
      const sway = web.moving ? Math.sin(now * 0.42) * 0.022 : 0;
      const out = grow.now;
      Object.assign(plaza.state, {
        turn: (between(TURN, pos) + sway) * (narrow ? 0.62 : 1) + (1 - out) * 0.5,
        long: between(LONG, pos) * mix(0.02, 1, out),
      });
      aimCamera();
      const key = JSON.stringify(plaza.state) + box.w + box.h + plaza.fresh;
      if (key !== drawn) plaza.draw();
      drawn = key;
    }
    return web.moving || !at.resting || Boolean(old);
  };

  /* ---------- moving the sun ---------- */
  let hand = null;
  const grab = event => {
    if (event.button || dive > 0.3) return;
    hand = { x: event.clientX, from: at.now, id: event.pointerId, moved: false };
  };
  sun.addEventListener('pointerdown', event => {
    grab(event);
    if (hand) sun.setPointerCapture(event.pointerId);
  });
  hero.querySelector('canvas').addEventListener('pointerdown', grab);
  addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && web.moving) {
      lean[0].to(event.clientX / innerWidth - 0.5);
      lean[1].to(event.clientY / innerHeight - 0.5);
    }
    if (hand?.id !== event.pointerId) return;
    const far = event.clientX - hand.x;
    if (!hand.moved && Math.abs(far) < 6) return;
    hand.moved = true;
    at.now = hold(hand.from + (far / (box.right - box.left)) * LAST, -0.05, LAST + 0.05);
    at.aim = at.now;
    at.speed = 0;
    web.wake();
  });
  const drop = event => {
    if (hand?.id !== event.pointerId) return;
    if (hand.moved) at.to(hold(Math.round(at.now), 0, LAST));
    hand = null;
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  slider.addEventListener('input', () => at.to(+slider.value));

  /* Pointing at an hour in the row shows it before going there. */
  for (const link of shell.querySelectorAll('.fms-web-day a')) {
    link.addEventListener('pointerenter', event => event.pointerType === 'mouse' && !hand && dive < 0.05 && at.to(+link.dataset.day));
  }

  /* ==================== the pinned day ==================== */
  const day = { wipe: 1, rest: 1, scenes: [] };
  day.scenes = [...document.querySelectorAll('.fms-web-scene')].map(element => ({ element, stage: element.querySelector('.fms-web-stage'), top: 0, high: 0, shown: 0, part: 0 }));
  web.day = day;
  const survey = () => {
    const pinned = root.classList.contains('is-day');
    day.wipe = innerHeight * 0.9;
    day.rest = innerHeight * 0.6;
    for (const one of day.scenes) {
      one.top = one.element.getBoundingClientRect().top + scrollY;
      one.high = one.element.offsetHeight;
      if (pinned) one.stage.style.removeProperty('--tilt');
      else {
        one.stage.style.removeProperty('--xt');
        one.element.classList.remove('is-near', 'is-full');
      }
    }
    /* A stage whose content does not fit would hide something, for example with very large text. Then nobody gets the pinned day. */
    if (pinned && day.scenes.some(one => [...one.stage.querySelectorAll('.fms-web-say')].some(say => say.getBoundingClientRect().height > innerHeight - 130))) root.classList.remove('is-day');
  };
  const turnPages = step => {
    const pinned = root.classList.contains('is-day');
    const gone = pinned && scrollY > day.wipe * 1.98; // from here every hour brings its own header
    if (gone && old) settleEdge(); // a jump can leave the opening while an edge is still passing
    header.classList.toggle('is-gone', gone);
    let moving = false;
    day.scenes.forEach((one, i) => {
      const goal = hold((scrollY - one.top) / day.wipe);
      if (!pinned) {
        one.part = hold((innerHeight - (one.top - scrollY)) / (innerHeight + one.high));
        /* The slanted edge lies flatter the higher it comes: it sweeps over the hour before it. */
        const risen = hold((innerHeight - (one.top - scrollY)) / innerHeight);
        const tilt = web.moving ? mix(1, 0.22, risen * risen) : 1;
        if (one.tilt !== tilt) one.stage.style.setProperty('--tilt', (one.tilt = tilt).toFixed(3));
        return;
      }
      one.shown += (goal - one.shown) * (1 - Math.exp(-step * 16));
      if (Math.abs(goal - one.shown) < 0.0008) one.shown = goal;
      else moving = true;
      one.part = hold((scrollY - one.top) / (day.wipe * 2 + day.rest));
      const next = day.scenes[i + 1];
      const near = one.shown > 0 && !(next && next.shown === 1) && scrollY < one.top + one.high + 40;
      one.element.classList.toggle('is-near', near);
      one.element.classList.toggle('is-full', one.shown === 1);
      if (!near) return;
      const [high, low] = edgeAt(one.shown, box.w || innerWidth, innerHeight);
      one.stage.style.setProperty('--xt', `${high.toFixed(1)}px`);
      one.stage.style.setProperty('--xb', `${low.toFixed(1)}px`);
    });
    return moving;
  };
  const goTo = (id, smooth = true) => {
    const one = day.scenes.find(scene => scene.element.id === id);
    if (!one || !root.classList.contains('is-day')) return false;
    scrollTo({ top: one.top + day.wipe + day.rest * 0.35, behavior: smooth && web.moving ? 'smooth' : 'instant' });
    return true;
  };
  web.goTo = goTo;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey) return;
    if (goTo(link.hash.slice(1))) {
      event.preventDefault();
      try {
        history.replaceState(null, '', link.hash);
      } catch {
        // A page shown inside another page may not change its address. The scroll already happened.
      }
    } else if (link.hash === '#isi') {
      event.preventDefault();
      scrollTo({ top: 0, behavior: web.moving ? 'smooth' : 'instant' });
      document.getElementById('isi').focus({ preventScroll: true });
    }
  });
  /* The keyboard can reach an hour that is still behind the edge. Bring it out first. */
  document.addEventListener('focusin', event => {
    const element = event.target.closest?.('.fms-web-scene');
    if (element && event.target.matches(':focus-visible')) {
      const one = day.scenes.find(scene => scene.element === element);
      if (root.classList.contains('is-day') && (scrollY < one.top + day.wipe || scrollY > one.top + day.wipe + day.rest + 4)) goTo(element.id, false);
    } else if (event.target.closest?.('header.fms-web-top, .fms-web-shell') && event.target.matches(':focus-visible') && scrollY > day.wipe * 0.4 && root.classList.contains('is-day')) scrollTo({ top: 0, behavior: 'instant' });
  });

  /* The pill tells the hour that is on the screen. */
  const pill = document.querySelector('.fms-web-pill');
  const names = [...shell.querySelectorAll('.fms-web-day a')].map(link => link.textContent.replace(link.querySelector('b').textContent, '').trim());
  let told = -1;
  const tell = () => {
    const middle = scrollY + innerHeight * 0.55;
    const i = Math.max(0, day.scenes.findLastIndex(one => one.top <= middle));
    if (i === told) return;
    told = i;
    pill.querySelector('b').textContent = web.hours[i].time;
    pill.querySelector('span > span').textContent = names[i];
    pill.style.setProperty('--sun', getComputedStyle(day.scenes[i].element).getPropertyValue('--sun'));
  };

  /* ==================== start ==================== */
  if (plaza) {
    PAINT.forEach((colors, i) => plaza.paint(i, { ...colorsOf(web.hours[i].hue), ...colors }));
    plaza.fresh = 0;
    settleEdge();
    root.classList.add('has-plaza');
    const load = async i => {
      const image = await fetchArt(i);
      if (image) plaza.picture(i, image);
      plaza.fresh += 1;
      web.wake();
    };
    load(web.first).then(() => {
      grow.to(1);
      const rest = () => ART.reduce((line, _, i) => line.then(() => (plaza.has(i) ? null : load(i))), Promise.resolve()); // the first hour comes first: scrolling leads there
      if (window.requestIdleCallback) requestIdleCallback(rest, { timeout: 700 });
      else setTimeout(rest, 400);
    });
  } else {
    /* No WebGL 2: the same opening as a still picture. */
    const still = Object.assign(new Image(), { alt: '', className: 'fms-web-plaza-still' });
    swap = () => (still.src = `assets/img/plaza/still-${hour}${matchMedia('(min-width: 960px)').matches ? '' : '-tall'}.webp`);
    swap();
    stage.prepend(still);
  }
  survey();
  measure();
  web.run(stage, show);
  web.run(document.querySelector('.fms-web-home'), step => {
    tell();
    return turnPages(step);
  });
  const again = () => {
    survey();
    drawn = '';
    web.wake();
  };
  new ResizeObserver(again).observe(document.body);
  root.addEventListener('fms:settle', () => {
    grow.set(1);
    settleEdge();
    again();
  });
  if (location.hash) requestAnimationFrame(() => goTo(location.hash.slice(1), false));
  addEventListener('hashchange', () => goTo(location.hash.slice(1), false));

  /* The end of the day: the same mark, seen from above, with the light of the next morning. */
  const end = document.querySelector('.fms-web-end');
  const evening = plaza && window.FmsPlaza.open(end.querySelector('canvas'));
  if (evening) {
    evening.paint(0, { ...colorsOf('0418'), ...PAINT[0] });
    let has = false;
    web.run(end, (step, now) => {
      if (!has && plaza.has(0)) {
        has = true;
        fetchArt(0).then(image => {
          if (image) evening.picture(0, image);
          web.wake();
        });
      }
      const rect = end.getBoundingClientRect();
      const part = hold((innerHeight - rect.top) / (innerHeight + rect.height));
      const wide = matchMedia('(min-width: 960px)').matches;
      Object.assign(evening.state, {
        turn: mix(-0.5, 0.42, part) + (web.moving ? Math.sin(now * 0.3) * 0.03 : 0), long: 1.5,
        eye: wide ? [1.6, 11.6, 9.6] : [1.6, 11.6, 9.6], look: [0.4, 0, 1.7], field: wide ? 0.7 : 0.74, move: wide ? [0.56, -0.12] : [0, -0.02],
      });
      evening.draw();
      return web.moving;
    });
  }
})();
