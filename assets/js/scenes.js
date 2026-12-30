/*! FMS Projects | (c) 2026 FMS Projects */
/* One small, touchable piece of every work. Each part only runs while its hour is on the screen. */
(() => {
  'use strict';
  const web = window.FmsWeb;
  const { mix, hold } = web;
  const root = document.documentElement;
  const number = new Intl.NumberFormat('id-ID');
  const rupiah = value => `Rp ${number.format(Math.round(value))}`;

  /* ==================== Muslim Core: every dot is a real number ==================== */
  {
    const scene = document.getElementById('muslim-core');
    const ring = scene.querySelector('.fms-web-ring');
    const canvas = ring.querySelector('canvas');
    const pen = canvas.getContext('2d');
    const screens = [...ring.querySelectorAll('.fms-web-phone img')];
    const tap = ring.querySelector('.fms-web-tap');
    const sum = scene.querySelector('.fms-web-sum');
    const SETS = [
      { many: 518, rows: 5, gold: 405, word: 'kota dan kabupaten punya jadwal shalatnya sendiri. Titik emas itu Kota Tangerang.' },
      { many: 114, rows: 2, gold: 0, word: 'surah, dengan terjemahan, tafsir, dan murottal per ayat. Titik emas itu Al-Fatihah.' },
      { many: 33, rows: 1, word: 'hitungan dalam satu putaran. Ketuk lingkaran di layar ponselnya.' },
    ];
    const MOST = 518;
    let now = 0;
    let told = 0;
    let turn = 0;
    /* Dots are laid out in rings, always with the same distance between two neighbours. */
    const layout = ({ many, rows }) => {
      const inner = rows === 1 ? 0.83 : 0.66;
      const radii = Array.from({ length: rows }, (_, i) => (rows === 1 ? inner : mix(inner, 0.96, i / (rows - 1))));
      const all = radii.reduce((a, b) => a + b, 0);
      let left = many;
      const dots = [];
      radii.forEach((r, i) => {
        const here = i === rows - 1 ? left : Math.round((many * r) / all);
        left -= here;
        for (let k = 0; k < here; k += 1) dots.push([r, (k / here) * Math.PI * 2 - Math.PI / 2, rows === 1 ? 0.027 : rows === 2 ? 0.0145 : 0.0092]);
      });
      return dots;
    };
    const plans = SETS.map(layout);
    const dots = Array.from({ length: MOST }, (_, i) => {
      const [r, a, s] = plans[0][i];
      return { r, a, s, lit: 0 };
    });
    const choose = i => {
      if (i === now) return;
      const before = screens[now];
      now = i;
      screens.forEach((screen, k) => {
        screen.classList.toggle('is-shown', k === i);
        screen.classList.toggle('is-under', screen === before);
      });
      tap.classList.toggle('is-shown', i === 2);
      sum.querySelector('b').textContent = SETS[i].many;
      sum.querySelector('span').textContent = SETS[i].word;
      web.wake();
    };
    screens[0].classList.add('is-shown');
    scene.querySelector('.fms-segment').addEventListener('fms:change', event => choose(event.detail));
    tap.addEventListener('click', () => {
      told = told === 33 ? 1 : told + 1;
      tap.querySelector('b').textContent = told;
      tap.setAttribute('aria-label', `Tambah hitungan tasbih, sekarang ${told} dari 33`);
      navigator.vibrate?.(12);
      web.wake();
    });
    const colors = {};
    web.run(ring, (step, time) => {
      const size = canvas.clientWidth;
      const sharp = Math.min(2, devicePixelRatio || 1);
      if (canvas.width !== Math.round(size * sharp)) {
        canvas.width = canvas.height = Math.round(size * sharp);
        const style = getComputedStyle(scene);
        colors.on = style.getPropertyValue('--action');
        colors.off = style.getPropertyValue('--soft');
      }
      if (web.moving) turn += step * 0.02;
      const quick = web.moving ? 1 - Math.exp(-step * 5.2) : 1;
      const plan = plans[now];
      const half = canvas.width / 2;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      const day = web.hours;
      let busy = false;
      dots.forEach((dot, i) => {
        const to = plan[i % plan.length];
        const here = i < plan.length;
        let away = to[1] - dot.a;
        away -= Math.PI * 2 * Math.round(away / (Math.PI * 2));
        const own = quick * (0.55 + 0.45 * ((i * 7) % 13) / 13); // not all at once
        dot.a += away * own;
        dot.r += (to[0] - dot.r) * own;
        dot.s += ((here ? to[2] : 0) - dot.s) * own;
        const lit = now === 2 ? +(i < told) : +(i === SETS[now].gold); // gold is yours: your city, your count
        dot.lit += (lit - dot.lit) * Math.min(1, quick * 2);
        if (Math.abs(away) > 0.001 || Math.abs(lit - dot.lit) > 0.01) busy = true;
        if (dot.s < 0.0008) return;
        const breath = (web.moving && now !== 2 ? 1 + 0.32 * Math.sin(time * 1.1 + i * 0.37) : 1) + dot.lit * (now === 2 ? 0.45 : 1.6);
        const a = dot.a + (now === 2 ? 0 : turn * (dot.r > 0.8 ? 1 : -1));
        pen.beginPath();
        pen.arc(half + Math.cos(a) * dot.r * half * 0.98, half + Math.sin(a) * dot.r * half * 0.98, dot.s * half * breath, 0, 7);
        pen.fillStyle = dot.lit > 0.5 ? colors.on : colors.off;
        pen.globalAlpha = mix(now === 2 ? 0.5 : 0.8, 1, dot.lit);
        pen.fill();
      });
      pen.globalAlpha = 1;
      return web.moving || busy || !day;
    });
  }

  /* ==================== FMS Admin Pro: under the shadow it is dark ==================== */
  {
    const board = document.querySelector('.fms-web-board-in');
    const range = board.querySelector('input');
    const cross = web.spring(58, { stiff: 210, damp: 27 });
    let hand = null;
    let touched = false;
    /* The edge leans, so the hand is measured at its own height. */
    const move = ({ clientX, clientY }) => {
      const rect = board.getBoundingClientRect();
      cross.to(hold(((clientX - rect.left - (rect.height / 2 - (clientY - rect.top)) / 2) / rect.width) * 100, 4, 96));
    };
    board.addEventListener('pointerdown', event => {
      if (event.button) return;
      hand = { id: event.pointerId, x: event.clientX, y: event.clientY, on: event.pointerType === 'mouse' };
      if (hand.on) {
        board.setPointerCapture(event.pointerId);
        touched = true;
        move(event);
      }
    });
    board.addEventListener('pointermove', event => {
      if (hand?.id !== event.pointerId) return;
      if (!hand.on && Math.abs(event.clientX - hand.x) > 6) {
        hand.on = touched = true;
        board.setPointerCapture(event.pointerId);
      }
      if (hand.on) move(event);
    });
    for (const name of ['pointerup', 'pointercancel']) board.addEventListener(name, () => (hand = null));
    range.addEventListener('input', () => {
      touched = true;
      cross.to(+range.value);
    });
    let written = '';
    web.run(board, (step, now) => {
      if (!touched && web.moving) cross.aim = 58 + Math.sin(now * 0.45) * 5; // the shadow moves by itself until somebody takes it
      cross.step(step);
      const x = cross.now.toFixed(2);
      if (x !== written) {
        board.style.setProperty('--x', `${x}%`);
        if (touched) range.value = Math.round(cross.now);
        written = x;
      }
      return !cross.resting || (!touched && web.moving);
    });

    const [light, dark] = board.querySelectorAll('img');
    let turn = 0;
    document.querySelector('.fms-web-looks').addEventListener('change', async event => {
      const look = event.target.value;
      const mine = (turn += 1);
      const next = [light, dark].map((image, i) => {
        const twin = image.cloneNode();
        twin.loading = 'eager';
        twin.src = `assets/img/looks/${look}-${i ? 'dark' : 'light'}.webp`;
        return twin;
      });
      try {
        await Promise.all(next.map(image => image.decode()));
      } catch {
        return; // the connection is gone: the dashboard on the screen stays
      }
      if (mine !== turn) return;
      const edge = board.querySelector('.fms-web-edge');
      const passed = [light, dark];
      next.forEach((twin, i) => {
        twin.classList.add('is-coming');
        twin.alt = '';
        board.insertBefore(twin, edge);
        const done = () => {
          passed[i].src = twin.src;
          passed[i].decode().catch(() => {}).then(() => twin.remove());
        };
        if (web.moving) twin.addEventListener('animationend', done, { once: true });
        else done();
      });
    });
  }

  /* ==================== Blau Laundry: the clothesline of the template ==================== */
  {
    const host = document.getElementById('jemuran');
    const basket = {};
    const word = document.querySelector('.fms-web-basket');
    const PRICE = 8000; // per kilo, the price list of the template
    const line = window.Blau.clothesline(host, {
      moving: () => web.moving,
      onPick(id) {
        basket[id] = (basket[id] ?? 0) + 1;
        line.count(basket);
        const list = Object.entries(basket);
        const grams = list.reduce((sum, [key, many]) => sum + window.Blau.garments.byId[key].grams * many, 0);
        const pieces = list.reduce((sum, [, many]) => sum + many, 0);
        const kilo = (grams / 1000).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
        word.innerHTML = `<b>${pieces} potong, ${kilo} kg.</b> Perkiraan ${rupiah((grams / 1000) * PRICE)}.`;
      },
    });
    root.addEventListener('fms:settle', line.play);
  }

  /* ==================== DompetPro: the bill is cut into equal parts ==================== */
  {
    const scene = document.getElementById('dompetpro');
    const bill = scene.querySelector('.fms-web-bill');
    const paper = bill.querySelector('.fms-web-paper');
    const strips = bill.querySelector('.fms-web-strips');
    const count = scene.querySelector('.fms-count');
    const tax = scene.querySelector('#pajak');
    const each = scene.querySelector('.fms-web-each');
    const WORDS = { 2: 'Berdua', 3: 'Bertiga', 4: 'Berempat', 5: 'Berlima', 6: 'Berenam' };
    const FOOD = 240000;
    let people = 4;
    let parts = [];
    const open = web.spring(0, { stiff: 120, damp: 15 });
    const money = () => {
      const extra = Math.round((FOOD * tax.value) / 100);
      return { extra, total: FOOD + extra, each: (FOOD + extra) / people };
    };
    const write = () => {
      const { extra, total, each: share } = money();
      for (const one of [paper, ...parts.map(part => part.copy)]) {
        one.querySelector('[data-tax]').textContent = number.format(extra);
        one.querySelector('[data-total]').textContent = rupiah(total);
      }
      for (const part of parts) part.element.dataset.each = number.format(Math.round(share));
      each.innerHTML = `${WORDS[people]}, masing-masing <b>${rupiah(share)}</b>.`;
    };
    const cut = () => {
      const [w, h] = [paper.offsetWidth, paper.offsetHeight];
      parts = Array.from({ length: people }, (_, i) => {
        const element = Object.assign(document.createElement('div'), { className: 'fms-web-strip' });
        const copy = paper.cloneNode(true);
        copy.removeAttribute('id');
        copy.style.cssText = `width:${w}px;height:${h}px;left:${(-i * w) / people}px`;
        element.style.cssText = `width:${w / people + 0.6}px;height:${h}px;--n:${people}`;
        element.append(copy);
        return { element, copy };
      });
      strips.replaceChildren(...parts.map(part => part.element));
      bill.classList.add('is-cut');
      write();
    };
    const place = now => {
      const w = paper.offsetWidth;
      const gap = Math.min(16, (innerWidth < 700 ? innerWidth - 30 - w : 60) / (people - 1)) * open.now;
      parts.forEach(({ element }, i) => {
        const side = i - (people - 1) / 2;
        const sway = web.moving ? Math.sin(now * 1.1 + i * 1.4) * 0.45 : 0;
        element.style.transform = `translate(${(i * w) / people + side * gap}px, ${Math.abs(side) * -5 * open.now}px) rotate(${(side * -0.9 + sway) * open.now}deg)`;
      });
    };
    let wide = 0;
    let seen = false;
    web.run(bill, (step, now) => {
      if (paper.offsetWidth !== wide && paper.offsetWidth) {
        wide = paper.offsetWidth;
        cut();
      }
      const scenePart = web.day.scenes[3];
      if (!seen && scenePart && (scenePart.shown > 0.72 || !root.classList.contains('is-day'))) {
        seen = true;
        open.to(1);
      }
      open.step(step);
      place(now);
      return web.moving || !open.resting;
    });
    const read = () => +count.querySelector('output b').textContent;
    new MutationObserver(() => {
      const next = read();
      if (!WORDS[next] || next === people) return;
      people = next;
      open.set(0);
      open.to(1);
      cut();
      web.wake();
    }).observe(count.querySelector('output'), { childList: true, subtree: true, characterData: true });
    tax.addEventListener('input', write);
    document.fonts?.ready.then(() => (wide = 0));
  }

  /* ==================== Kadaku: the name of the guest is on every cover ==================== */
  {
    const field = document.getElementById('tamu');
    const covers = [...document.querySelectorAll('[data-guest]')];
    const write = () => {
      const name = field.value.trim() || 'Bapak/Ibu/Saudara/i';
      for (const cover of covers) cover.textContent = name;
    };
    field.addEventListener('input', write);
    field.addEventListener('keydown', event => event.key === 'Enter' && field.blur());
    write();
    const cards = [...document.querySelectorAll('.fms-web-cards li')];
    const list = document.querySelector('.fms-web-cards');
    web.run(list, () => {
      const one = web.day.scenes[4];
      const pinned = root.classList.contains('is-day');
      cards.forEach((card, i) => {
        const up = pinned ? hold((one.shown - 0.35 - i * 0.07) / 0.45) : 1;
        card.style.transform = up < 1 ? `translateY(${(1 - up ** 0.5) * 70}svh)` : '';
      });
      return false;
    });
  }

  /* ==================== FMS Design System: three handles, one wall ==================== */
  {
    const wall = document.querySelector('.fms-web-wall');
    const [form, motion, shade] = ['bentuk', 'gerak', 'warna'].map(id => document.getElementById(id));
    const { build, lchToHex } = window.FmsTheme;
    const NAMES = { brand: 'brand', 'on-brand': 'on-brand', 'brand-soft': 'brand-soft', 'brand-text': 'brand-text', ink: 'ink', muted: 'muted', surface: 'surface', subtle: 'subtle', line: 'line', success: 'success', warning: 'warning', danger: 'danger' };
    const paint = () => {
      const theme = build({ brand: lchToHex(0.5, 0.17, +shade.value), radius: +form.value, bounce: +motion.value / 100, duration: 460 });
      const tones = {
        '': theme.light,
        'is-pale': { ...theme.light, surface: theme.light.subtle, subtle: theme.light.surface },
        'is-bright': { ...theme.light, ...theme.bright, surface: theme.palette.bright, subtle: theme.bright['brand-soft'] },
        'is-ink': { ...theme.dark, surface: theme.palette.deep },
      };
      for (const tile of wall.querySelectorAll(':scope > div > div')) {
        const tone = tones[['is-pale', 'is-bright', 'is-ink'].find(name => tile.classList.contains(name)) ?? ''];
        for (const [from, to] of Object.entries(NAMES)) tile.style.setProperty(`--fms-${to}`, tone[from]);
        tile.style.setProperty('--fms-field', tone['brand-soft']);
        tile.style.setProperty('--fms-edge', tone.muted);
        tile.style.setProperty('--fms-focus', tone.ink);
        tile.style.setProperty('--fms-pick', tone.brand);
        tile.style.setProperty('--fms-on-pick', tone['on-brand']);
      }
      wall.style.setProperty('--fms-radius', `${theme.radius}px`);
      wall.style.setProperty('--fms-spring', theme.motion.css);
      wall.style.setProperty('--fms-dur', `${theme.motion.settle}ms`);
    };
    let queued = 0;
    const later = () => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(paint);
    };
    for (const input of [form, motion, shade]) input.addEventListener('input', later);
    paint();
    const columns = [...wall.children];
    let kept = null; // a tile with the keyboard focus stays in sight, whatever the scroll position says
    wall.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible')) return;
      const column = columns.find(one => one.contains(event.target));
      const tile = [...column.children].find(one => one.contains(event.target));
      kept = { column, y: tile.offsetTop + tile.offsetHeight / 2 - wall.offsetHeight / 2 };
      web.wake();
    });
    wall.addEventListener('focusout', () => {
      kept = null;
      web.wake();
    });
    web.run(wall, () => {
      const one = web.day.scenes[5];
      const pinned = root.classList.contains('is-day');
      columns.forEach((column, i) => {
        const room = Math.max(0, column.offsetHeight - wall.offsetHeight);
        const t = i % 2 ? 1 - one.part : one.part;
        const y = kept?.column === column ? hold(kept.y, 0, room) : room * t;
        column.style.transform = pinned && room ? `translateY(${(-y).toFixed(1)}px)` : '';
      });
      return false;
    });
  }
})();
