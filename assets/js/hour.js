/*! FMS Projects | (c) 2026 FMS Projects */
/* Runs right after the opening is in the page, before it is painted: the visitor's own clock picks the hour. */
(() => {
  'use strict';
  const web = window.FmsWeb;
  const hero = document.querySelector('.fms-web-hero');
  const shell = hero.querySelector('.fms-web-shell');
  const links = [...shell.querySelectorAll('.fms-web-day a')];
  web.hours = links.map(link => {
    const time = link.querySelector('b').textContent;
    return { id: link.hash.slice(1), time, minutes: +time.slice(0, 2) * 60 + +time.slice(3), part: link.dataset.part, name: link.dataset.name, hue: link.dataset.hue };
  });
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const asked = new URLSearchParams(location.search).get('jam');
  const last = web.hours.findLastIndex(hour => hour.minutes <= minutes);
  // After midnight it is still the night of the last hour.
  web.first = /^[0-5]$/.test(asked ?? '') ? +asked : last < 0 ? web.hours.length - 1 : last;

  /* Writes one hour into the opening: colors, the button, the slider and the row of hours. */
  web.showHour = index => {
    const { id, time, part, name, hue } = web.hours[index];
    for (const element of [hero, shell, document.querySelector('header.fms-web-top')]) element.dataset.hour = hue;
    const open = shell.querySelector('[data-hero-open]');
    open.textContent = `Lihat ${name}`;
    open.href = `#${id}`;
    links.forEach((link, i) => (i === index ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
    const slider = shell.querySelector('#jam');
    slider.value = index;
    slider.setAttribute('aria-valuetext', `${time}, ${part}, ${name}`);
    shell.querySelector('.fms-web-now b').textContent = time;
    shell.querySelector('.fms-web-now span').textContent = part;
  };
  web.showHour(web.first);
})();
