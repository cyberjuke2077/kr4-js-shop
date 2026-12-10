const iconPaths = {
  cart: 'M2 4h3l2.2 11h11.3l2-8H6 M8 18.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M16 18.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  heart: 'M20.5 5.2a5 5 0 0 0-7.1 0L12 6.7l-1.4-1.5a5 5 0 0 0-7.1 7.1L12 21l8.5-8.7a5 5 0 0 0 0-7.1Z',
  compare: 'M3 20h18 M5 16v-6h3v6z M11 16V4h3v12z M17 16V8h3v8z',
  search: 'M16.5 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z M15 15l6 6',
  eye: 'M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  check: 'm4.5 12 4.7 4.7L19.5 6.5',
  close: 'm6 6 12 12 M18 6 6 18',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z M14.3 10a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M12 7v5l3.5 2',
  phone: 'M8.6 3.5 11 8l-2.4 2.3a14.5 14.5 0 0 0 5.1 5.1L16 13l4.5 2.4v2.9c0 1.4-1.2 2.4-2.5 2.2A19.3 19.3 0 0 1 3.5 6c-.2-1.3.8-2.5 2.2-2.5Z',
  input: 'M3 6h18v12H3z M6 10h1m3 0h1m3 0h1m3 0h.1 M7 14h10',
  audio: 'M4 13v-2a8 8 0 0 1 16 0v2 M4 12h4v8H6a2 2 0 0 1-2-2z M20 12h-4v8h2a2 2 0 0 0 2-2z',
  video: 'M4 5h16v11H4z M14.8 10.5a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0Z M12 16v4m-4 0h8',
  desk: 'M2.5 12.5h19 M5 12.5v7 M19 12.5v7 M6.5 4h11v6h-11z M12 10v2.5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  expand: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  filters: 'M3 7h3m5 0h10 M3 17h10m5 0h3 M6 4.5h5v5H6z M13 14.5h5v5h-5z',
  chevron: 'm6 9 6 6 6-6',
};

function createIcon(name) {
  const namespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(namespace, 'svg');
  icon.classList.add('shop-icon');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', iconPaths[name]);
  icon.append(path);
  return icon;
}

for (const element of document.querySelectorAll('[data-icon]')) {
  element.prepend(createIcon(element.dataset.icon));
}
