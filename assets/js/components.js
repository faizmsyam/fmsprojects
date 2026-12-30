/*! FMS Design System v2.1.0 | MIT License | (c) 2026 FMS Projects */
/* Only the components this website uses. Written by tools/components.mjs. */
(() => {
const parts = {
'button': document => {
for (const button of document.querySelectorAll('.fms-button')) {
  button.addEventListener('pointerdown', event => {
    const box = button.getBoundingClientRect();
    button.style.setProperty('--x', `${event.clientX - box.left}px`);
    button.style.setProperty('--y', `${event.clientY - box.top}px`);
    button.classList.remove('is-rippling');
    void button.offsetWidth; // restart the animation
    button.classList.add('is-rippling');
  });
}
    
},

'hold-confirm': document => {
for (const button of document.querySelectorAll('.fms-hold')) {
  const [label, fill] = button.children;
  const idle = label.textContent;
  const setText = text => (label.textContent = fill.textContent = text);
  const start = () => button.dataset.state !== 'done' && button.classList.add('is-holding');
  const stop = () => button.classList.remove('is-holding');

  button.addEventListener('pointerdown', start);
  for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) button.addEventListener(type, stop);
  button.addEventListener('keydown', event => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) start();
  });
  button.addEventListener('contextmenu', event => event.preventDefault());

  // The fill only finishes its transition when the press lasted long enough.
  fill.addEventListener('transitionend', () => {
    if (!button.classList.contains('is-holding')) return;
    stop();
    button.dataset.state = 'done';
    setText(button.dataset.done);
    button.dispatchEvent(new CustomEvent('fms:confirm', { bubbles: true }));
    if (!button.dataset.reset) return;
    setTimeout(() => {
      delete button.dataset.state;
      setText(idle);
    }, +button.dataset.reset);
  });
}
    
},

'segmented': document => {
for (const group of document.querySelectorAll('.fms-segment')) {
  const items = [...group.querySelectorAll('[role="radio"]')];
  // data-name sends the value along with a normal form.
  const field = Object.assign(document.createElement('input'), { type: 'hidden', name: group.dataset.name ?? '' });
  if (field.name) group.append(field);
  const keep = item => (field.value = item.value || item.textContent.trim());

  const place = item => {
    group.style.setProperty('--left', `${item.offsetLeft}px`);
    group.style.setProperty('--right', `${group.clientWidth - item.offsetLeft - item.offsetWidth}px`);
  };
  const select = next => {
    const from = items.findIndex(item => item.getAttribute('aria-checked') === 'true');
    const forward = items.indexOf(next) >= from;
    group.style.setProperty('--trail', forward ? '.5s' : '.28s');
    group.style.setProperty('--lead', forward ? '.28s' : '.5s');
    for (const item of items) {
      item.setAttribute('aria-checked', item === next);
      item.tabIndex = item === next ? 0 : -1;
    }
    place(next);
    keep(next);
    group.dispatchEvent(new CustomEvent('fms:change', { bubbles: true, detail: items.indexOf(next) }));
  };

  group.addEventListener('click', event => {
    const item = event.target.closest('[role="radio"]');
    if (item) select(item);
  });
  group.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = items[(items.indexOf(event.target) + step + items.length) % items.length];
    next.focus();
    select(next);
  });
  const current = () => items.find(item => item.getAttribute('aria-checked') === 'true');
  keep(current());
  // The names change width too, for example when the font arrives.
  const watch = new ResizeObserver(() => place(current()));
  for (const part of [group, ...items]) watch.observe(part);
}
    
},

'otp': document => {
for (const otp of document.querySelectorAll('.fms-otp')) {
  const english = (window.document.documentElement.lang || 'id').startsWith('en');
  const input = otp.querySelector('input');
  const cells = [...otp.querySelectorAll('i')];
  const note = otp.querySelector('p');
  const help = note.textContent;
  cells.forEach((cell, i) => cell.style.setProperty('--i', i));

  // Call these from your own check: otp.finish(true) or otp.finish(false, 'Kode sudah kedaluwarsa.')
  otp.finish = (ok, message) => {
    otp.dataset.state = ok ? 'ok' : 'error';
    note.textContent = message || (ok ? (english ? 'The code is right.' : 'Kode cocok.') : english ? 'Wrong code. Check the latest message.' : 'Kode salah. Periksa lagi pesan terakhir.');
    if (!ok) setTimeout(() => {
      input.value = '';
      draw();
    }, 700);
  };

  const draw = () => {
    cells.forEach((cell, i) => {
      const digit = input.value[i] || '';
      if (cell.textContent !== digit) {
        cell.replaceChildren();
        if (digit) cell.append(Object.assign(document.createElement('b'), { textContent: digit }));
      }
      cell.classList.toggle('is-active', i === Math.min(input.value.length, cells.length - 1));
    });
  };

  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, cells.length);
    if (input.value) {
      delete otp.dataset.state;
      note.textContent = help;
    }
    draw();
    if (input.value.length < cells.length) return;
    otp.dispatchEvent(new CustomEvent('fms:complete', { bubbles: true, detail: input.value }));
    if (otp.dataset.demo) otp.finish(input.value === otp.dataset.demo);
  });
  draw();
}
    
},

'slider': document => {
for (const slider of document.querySelectorAll('.fms-slider')) {
  const input = slider.querySelector('input');
  const bubble = slider.querySelector('output');
  let last = +input.value;
  let rest;

  const update = () => {
    const value = +input.value;
    slider.style.setProperty('--p', (value - input.min) / (input.max - input.min));
    bubble.textContent = `${value.toLocaleString((window.document.documentElement.lang || 'id').startsWith('en') ? 'en' : 'id')} ${slider.dataset.unit}`;
    input.setAttribute('aria-valuetext', bubble.textContent);
    // The bubble leans against the direction of travel, then swings back.
    const speed = Math.max(-1, Math.min(1, (last - value) / 3));
    slider.style.setProperty('--tilt', `${speed * 26}deg`);
    last = value;
    clearTimeout(rest);
    rest = setTimeout(() => slider.style.setProperty('--tilt', '0deg'), 70);
  };
  input.addEventListener('input', update);
  update();
}
    
},

'stepper': document => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const box of document.querySelectorAll('.fms-count')) {
  const output = box.querySelector('output');
  const [less, more] = box.querySelectorAll('button');
  const min = +box.dataset.min;
  const max = +box.dataset.max;
  let value = +output.textContent;
  let timer;
  // 1 moves like Global, 0 keeps only the short changes that Corporate uses.
  const lively = () => +getComputedStyle(box).getPropertyValue('--motion') > 0;
  // data-name sends the value along with a normal form.
  const field = Object.assign(document.createElement('input'), { type: 'hidden', name: box.dataset.name ?? '', value });
  if (field.name) box.append(field);
  const limits = () => {
    less.setAttribute('aria-disabled', value === min);
    more.setAttribute('aria-disabled', value === max);
  };
  limits();

  const step = dir => {
    const next = Math.min(max, Math.max(min, value + dir));
    if (next === value) {
      box.classList.remove('is-stuck');
      void box.offsetWidth;
      box.classList.add('is-stuck');
      return clearTimeout(timer);
    }
    value = next;
    const old = output.lastElementChild;
    const digit = Object.assign(document.createElement('b'), { textContent: value });
    output.append(digit);
    const timing = { duration: lively() ? 260 : 130, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'both' };
    if (still) old.remove();
    else {
      digit.animate([{ transform: `translateY(${dir * 100}%)` }, { transform: 'none' }], timing);
      old.animate([{ transform: 'none' }, { transform: `translateY(${dir * -100}%)` }], timing).onfinish = () => old.remove();
    }
    field.value = value;
    limits();
    box.dispatchEvent(new CustomEvent('fms:change', { bubbles: true, detail: value }));
  };

  for (const button of [less, more]) {
    const dir = +button.dataset.step;
    // Hold to repeat, a little faster every time.
    let held = false;
    const repeat = wait => {
      timer = setTimeout(() => {
        held = true;
        step(dir);
        repeat(Math.max(60, wait * 0.85));
      }, wait);
    };
    button.addEventListener('pointerdown', () => {
      held = false;
      repeat(420);
    });
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(type, () => clearTimeout(timer));
    button.addEventListener('click', () => held || step(dir));
  }
}
    
},

'rating': document => {
const english = (window.document.documentElement.lang || 'id').startsWith('en');
const WORDS = english ? ['', 'Disappointed', 'Not great', 'Fine', 'Good', 'Excellent'] : ['', 'Kecewa', 'Kurang', 'Cukup', 'Puas', 'Sangat puas'];

for (const rate of document.querySelectorAll('.fms-rate')) {
  const stars = [...rate.querySelectorAll('label')];
  const word = rate.querySelector('p');
  const picked = () => +(rate.querySelector('input:checked')?.value ?? 0);
  const draw = value => {
    stars.forEach((star, i) => {
      star.style.setProperty('--i', i);
      star.classList.toggle('is-on', i < value);
    });
    word.textContent = WORDS[value] || (english ? 'Tap a star' : 'Ketuk bintangnya');
  };

  stars.forEach((star, i) => star.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    rate.classList.remove('is-picked');
    draw(i + 1);
  }));
  rate.addEventListener('pointerleave', () => draw(picked()));
  rate.addEventListener('change', () => {
    rate.classList.remove('is-picked');
    void rate.offsetWidth;
    rate.classList.add('is-picked');
    draw(picked());
    rate.dispatchEvent(new CustomEvent('fms:change', { bubbles: true, detail: picked() }));
  });
  draw(picked());
}
    
},

'bell': document => {
for (const box of document.querySelectorAll('.fms-bell')) {
  const bell = box.querySelector('.fms-bell-main');
  const badge = box.querySelector('b');
  let unread = +badge.textContent;

  // box.notify(3) sets the unread count and rings when it went up.
  box.notify = next => {
    const more = next > unread;
    unread = next;
    if (unread) badge.textContent = unread > 99 ? '99+' : unread;
    box.classList.toggle('is-empty', !unread);
    bell.setAttribute('aria-label', (window.document.documentElement.lang || 'id').startsWith('en') ? (unread ? `Notifications, ${unread} unread` : 'Notifications, all read') : unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi, semua sudah dibaca');
    if (!more) return;
    box.classList.remove('is-ringing');
    void box.offsetWidth;
    box.classList.add('is-ringing');
  };
  bell.addEventListener('click', () => box.notify(0));
  box.querySelector('.fms-bell-add')?.addEventListener('click', () => box.notify(unread + 1)); // demo button, optional
}
    
},

'countdown': document => {
for (const clock of document.querySelectorAll('.fms-flip')) {
  const end = Date.now() + clock.dataset.seconds * 1000;
  const half = (side, text, flap) => Object.assign(document.createElement('i'), { className: `fms-flip-${side}${flap ? ' is-flap' : ''}`, textContent: text });

  const show = (panel, text) => {
    const old = panel.dataset.value;
    if (old === text) return;
    panel.dataset.value = text;
    if (old === undefined) return panel.replaceChildren(half('top', text), half('low', text));
    const flap = half('low', text, true);
    panel.replaceChildren(half('top', text), half('low', old), half('top', old, true), flap);
    flap.addEventListener('animationend', () => panel.replaceChildren(half('top', text), half('low', text)));
  };
  const tick = () => {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    const parts = { h: Math.floor(left / 3600), m: Math.floor(left / 60) % 60, s: left % 60 };
    for (const [unit, value] of Object.entries(parts)) show(clock.querySelector(`[data-unit="${unit}"] p`), String(value).padStart(2, '0'));
    if (left) return;
    clearInterval(timer);
    clock.classList.add('is-over');
    clock.dispatchEvent(new CustomEvent('fms:end', { bubbles: true }));
  };
  const timer = setInterval(() => (clock.isConnected ? tick() : clearInterval(timer)), 1000);
  tick();
}
    
},

'donut-chart': document => {
for (const root of document.querySelectorAll('.fms-donut')) {
  const NS = 'http://www.w3.org/2000/svg';
  const english = (root.closest('[lang]')?.lang || 'id').startsWith('en');
  const number = new Intl.NumberFormat(english ? 'en' : 'id');
  const percent = new Intl.NumberFormat(english ? 'en' : 'id', { style: 'percent', maximumFractionDigits: 0 });
  const list = root.querySelector('ul');
  const parts = [...list.children].map((li, i) => ({ li, name: li.textContent.trim(), value: +li.dataset.value, color: `var(--c${(i % 5) + 1})` }));
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const R = 42;
  const ROUND = 2 * Math.PI * R;
  const GAP = 1.6;

  const svg = root.ownerDocument.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  const ring = Object.assign(document.createElement('div'), { className: 'fms-donut-ring' });
  const middle = Object.assign(document.createElement('div'), { innerHTML: '<b></b><span></span>' });
  const [big, small] = middle.children;
  ring.append(svg, middle);
  list.before(ring);

  let from = 0;
  for (const part of parts) {
    const share = part.value / total;
    const arc = root.ownerDocument.createElementNS(NS, 'circle');
    for (const [key, value] of Object.entries({ cx: 50, cy: 50, r: R, stroke: part.color, transform: 'rotate(-90 50 50)', 'stroke-dasharray': `${Math.max(0.5, share * ROUND - GAP)} ${ROUND}`, 'stroke-dashoffset': -from * ROUND - GAP / 2 })) arc.setAttribute(key, value);
    const button = Object.assign(document.createElement('button'), { type: 'button' });
    const dot = document.createElement('i');
    dot.style.background = part.color;
    button.append(dot, `${part.name} `, Object.assign(document.createElement('b'), { textContent: percent.format(share) }));
    button.setAttribute('aria-label', `${part.name} ${percent.format(share)}, ${number.format(part.value)} ${root.dataset.unit ?? ''}`);
    part.li.replaceChildren(button);
    svg.append(arc);
    Object.assign(part, { arc, button, share, from });
    from += share;
  }
  let kept = null;
  const read = part => {
    root.classList.toggle('is-reading', !!part);
    for (const other of parts) {
      other.arc.classList.toggle('is-on', other === part);
      other.button.classList.toggle('is-on', other === part);
    }
    big.textContent = part ? percent.format(part.share) : number.format(total);
    small.textContent = part ? part.name : root.dataset.unit ?? '';
  };
  for (const part of parts)
    for (const el of [part.arc, part.button]) {
      el.addEventListener('pointerenter', event => event.pointerType === 'mouse' && read(part));
      el.addEventListener('pointerleave', event => event.pointerType === 'mouse' && read(kept));
      // A tap keeps the slice until it is tapped again.
      el.addEventListener('click', () => {
        kept = kept === part ? null : part;
        read(kept);
      });
    }
  list.addEventListener('focusin', event => event.target.matches(':focus-visible') && read(parts.find(part => part.button === event.target)));
  list.addEventListener('focusout', () => read(kept));
  read(null);

  /* Slices sweep in one after another. */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const time = +getComputedStyle(root).getPropertyValue('--motion') > 0 ? 900 : 350;
    for (const part of parts) part.arc.animate([{ strokeDasharray: `0 ${ROUND}` }, { strokeDasharray: part.arc.getAttribute('stroke-dasharray') }], { duration: time * Math.max(0.12, part.share), delay: time * part.from, fill: 'backwards', easing: 'ease-out' });
  }
  new ResizeObserver(() => root.classList.toggle('is-narrow', root.clientWidth < 350)).observe(root);
}
    
},

'gauge': document => {
for (const root of document.querySelectorAll('.fms-gauge')) {
  const english = (root.closest('[lang]')?.lang || 'id').startsWith('en');
  const [min, max] = [+(root.dataset.min ?? 0), +(root.dataset.max ?? 100)];
  const stops = [min, ...(root.dataset.zones ?? '').split(',').filter(Boolean).map(Number), max];
  const names = (root.dataset.labels ?? '').split(',').filter(Boolean);
  const share = value => Math.min(1, Math.max(0, (value - min) / (max - min)));
  const title = root.querySelector('p').textContent.trim();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* A half circle from left to right, with a small gap between the zones. */
  const point = f => [100 - 80 * Math.cos(Math.PI * f), 100 - 80 * Math.sin(Math.PI * f)].map(n => n.toFixed(2)).join(' ');
  const gap = +getComputedStyle(root).getPropertyValue('--motion') > 0 ? 0.052 : 0.006;
  const arcs = stops.slice(1).map((end, i) => {
    const [a, z] = [share(stops[i]) + (i ? gap : 0), share(end) - (i < stops.length - 2 ? gap : 0)];
    // Two zones are good and bad, three have a middle.
    const zone = stops.length === 3 && i === 1 ? 2 : Math.min(i, 2);
    return `<path data-zone="${zone}" d="M${point(a)}A80 80 0 0 1 ${point(Math.max(a, z))}"/>`;
  });
  root.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 200 114" aria-hidden="true">${arcs.join('')}<g><polygon points="96.500,100 99.200,38 100.800,38 103.500,100"/></g><circle cx="100" cy="100" r="10"/></svg><b aria-hidden="true"></b>`);
  const [svg, number, label] = root.children;
  root.setAttribute('role', 'meter');
  root.setAttribute('aria-valuemin', min);
  root.setAttribute('aria-valuemax', max);
  root.setAttribute('aria-label', title);

  /* The needle is a spring: it shoots past, comes back, and settles. */
  let [at, speed, frame] = [min, 0, 0];
  const draw = () => {
    svg.style.setProperty('--turn', `${(share(at) * 180 - 90).toFixed(2)}deg`);
    number.firstChild.data = Math.round(at).toLocaleString(english ? 'en' : 'id');
  };
  const set = () => {
    const value = Math.min(max, Math.max(min, +root.dataset.value || 0));
    const zone = Math.max(0, stops.findLastIndex((stop, i) => i < stops.length - 1 && value >= stop));
    [...svg.querySelectorAll('path')].forEach((arc, i) => arc.classList.toggle('is-on', i === zone));
    const unit = root.dataset.unit ?? '';
    number.innerHTML = ' ';
    if (unit) number.append(Object.assign(document.createElement('small'), { textContent: unit }));
    label.replaceChildren(title, ...(names[zone] ? [': ', Object.assign(document.createElement('strong'), { textContent: names[zone] })] : []));
    root.setAttribute('aria-valuenow', value);
    root.setAttribute('aria-valuetext', `${value.toLocaleString(english ? 'en' : 'id')}${unit}${names[zone] ? `, ${names[zone]}` : ''}`);
    const lively = +getComputedStyle(root).getPropertyValue('--motion') > 0;
    cancelAnimationFrame(frame);
    let before = performance.now();
    const step = now => {
      // Counted in sixtieths of a second, so a 120 Hz screen moves at the same pace.
      const k = Math.min(3, Math.max(0, now - before) * 0.06);
      before = now;
      speed = (speed + (value - at) * (lively ? 0.045 : 0.09) * k) * (lively ? 0.86 : 0.6) ** k;
      at += speed * k;
      const still = Math.abs(value - at) < (max - min) / 2000 && Math.abs(speed) < (max - min) / 2000;
      if (still) [at, speed] = [value, 0];
      draw();
      if (!still) frame = requestAnimationFrame(step);
    };
    if (calm.matches) {
      at = value;
      draw();
    } else frame = requestAnimationFrame(step);
  };
  set();
  // Change data-value from anywhere and the needle follows.
  new MutationObserver(set).observe(root, { attributeFilter: ['data-value'] });
}
    
},
};

/* Component scripts only touch document. This stand-in keeps them inside root and skips elements they already have. */
const seen = {};
const scope = (id, root) => ({
  createElement: tag => document.createElement(tag),
  querySelector: selector => document.querySelector(selector),
  querySelectorAll(selector) {
    const done = (seen[id + selector] ??= new WeakSet());
    const found = [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)].filter(el => !done.has(el));
    for (const el of found) done.add(el);
    return found;
  },
});

window.FMS = {
  mount(root = document) {
    for (const [id, start] of Object.entries(parts)) {
      try {
        start(scope(id, root));
      } catch (error) {
        console.error(`FMS ${id}:`, error); // one broken markup must not stop the others
      }
    }
  },
};
FMS.mount();
})();
