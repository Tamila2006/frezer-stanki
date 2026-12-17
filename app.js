/* ============================================================
   ФрезТех — app.js
   Каталог, фильтры, корзина, кабинет, слайдер, поиск, прелоадер
   ============================================================ */
'use strict';

/* ---------- Утилиты ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => n.toLocaleString('ru-RU') + ' ₽';
const num2 = s => parseInt(String(s).replace(/\D/g, ''), 10) || 0;

const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  del: k => localStorage.removeItem(k)
};

function toast(msg, err = false) {
  let box = $('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' toast--err' : '');
  t.innerHTML = (err
    ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>'
    : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m8.5 12.5 2.5 2.5 5-6"/></svg>')
    + '<span>' + msg + '</span>';
  box.appendChild(t);
  setTimeout(() => { t.classList.add('is-out'); setTimeout(() => t.remove(), 320); }, 3200);
}

/* ---------- SVG-иконки (линейный синий стиль) ---------- */
const GEAR = '<svg class="ic ic--fill" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.29-2.02c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.29 2.02c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22l-1.92 3.32c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.29 2.02c.04.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.29-2.02c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>';
const I = {
  check: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8.4 12.4 2.4 2.4 4.8-5.2"/></svg>',
  truck: '<svg class="ic" viewBox="0 0 24 24"><path d="M3.5 7.8A1.8 1.8 0 0 1 5.3 6h7.9a1.8 1.8 0 0 1 1.8 1.8V15H9.9"/><path d="M15 9.3h3.4c.6 0 1.2.33 1.5.86l1.6 2.84V15h-2.2"/><circle cx="7.4" cy="16.6" r="1.9"/><circle cx="16.6" cy="16.6" r="1.9"/><path d="M9.3 16.6h5.4"/></svg>',
  headset: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 13.5a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4.2" height="6" rx="1.8"/><rect x="16.8" y="13" width="4.2" height="6" rx="1.8"/><path d="M20.5 19v.5a2.5 2.5 0 0 1-2.5 2.5h-3.4"/></svg>',
  doc: '<svg class="ic" viewBox="0 0 24 24"><path d="M6.5 3.5h7.6L19 8.4v11.1a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-14a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M14 3.7V8.5H19"/><path d="M9 12.5h6M9 16h6"/></svg>',
  phone: '<svg class="ic" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  search: '<svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  user: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 21c.7-4 3.9-6 7.5-6s6.8 2 7.5 6"/></svg>',
  cart: '<svg class="ic" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.6"/><circle cx="17.5" cy="20" r="1.6"/><path d="M3 3.5h2.3l2.5 11.2a1.6 1.6 0 0 0 1.6 1.3h8.2a1.6 1.6 0 0 0 1.6-1.25L20.7 8H6.1"/></svg>',
  heart: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 20.3 5 13.4a4.8 4.8 0 0 1 6.8-6.8l.2.2.2-.2a4.8 4.8 0 0 1 6.8 6.8z"/></svg>',
  mail: '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  pin: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  clock: '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
  chev: '<svg class="ic" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  arrow: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  close: '<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  trash: '<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7m-9 0 1 13a2 2 0 0 0 2 1.8h6A2 2 0 0 0 17 20l1-13"/></svg>',
  box: '<svg class="ic" viewBox="0 0 24 24"><path d="m12 2.7 8.5 4.9v8.8L12 21.3 3.5 16.4V7.6z"/><path d="m3.7 7.8 8.3 4.8 8.3-4.8M12 12.6v8.5"/></svg>',
  list: '<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8.5h6M9 12h6M9 15.5h4"/></svg>',
  logout: '<svg class="ic" viewBox="0 0 24 24"><path d="M9 21H5.5A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3H9"/><path d="m15 16 4-4-4-4M19 12H9"/></svg>',
  wa: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 9.2c.4 2.6 3.4 5.3 6 5.8l1.3-1.2 2 1c-.4 1.6-1.7 2.2-3.3 1.8-3-.8-6.6-4.2-7.4-7.2-.4-1.5.2-2.8 1.7-3.2l1 2z"/></svg>',
  tg: '<svg class="ic" viewBox="0 0 24 24"><path d="m21 4.5-18 7 5.5 2L10 19l3-3.5 4.5 3.5z"/><path d="M21 4.5 8.5 13.5"/></svg>',
  yt: '<svg class="ic" viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="m10.2 9.3 4.8 2.7-4.8 2.7z"/></svg>'
};

/* ---------- SVG станка (иллюстрация товара) ---------- */
function machineImg(p) {
  const fall = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 160 120%27%3E%3Crect width=%27160%27 height=%27120%27 fill=%27%23E8F0FB%27/%3E%3Cg stroke=%27%231D5FBF%27 stroke-width=%274%27 fill=%27none%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M18 100h124M38 100V38h64v62M102 54h38%27/%3E%3Ccircle cx=%27118%27 cy=%2754%27 r=%2711%27/%3E%3C/g%3E%3C/svg%3E';
  if (p && p.img) {
    const local = 'img/' + p.id + '.jpg';
    return '<img class="p-photo" referrerpolicy="no-referrer" src="' + p.img + '" data-local="' + local + '" alt="' + p.name + '" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.dataset.local}else{this.onerror=null;this.src=&apos;' + fall + '&apos;}">';
  }
  return machineSVG(p && p.id ? p.id.split('').reduce((x, c) => x + c.charCodeAt(0), 0) % 6 : 0);
}

function machineSVG(v = 0) {
  const palettes = [
    ['#8D97A4', '#6E7887', '#B7BFC9', '#545E6C'],
    ['#8FA3B8', '#6B8098', '#B9C8D6', '#4E617A'],
    ['#96A0AB', '#75808D', '#C0C7D0', '#5A6472'],
    ['#8795A8', '#68788D', '#AFBDCD', '#4C5C72'],
    ['#93A0AE', '#727E8C', '#BCC6D0', '#57626F'],
    ['#8A97A6', '#6C7A8A', '#B4BFCB', '#505D6C']
  ];
  const p = palettes[v % palettes.length];
  return '<svg viewBox="0 0 420 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Фрезерный станок">'
    + '<rect x="46" y="272" width="330" height="18" rx="4" fill="' + p[3] + '"/>'
    + '<rect x="66" y="258" width="120" height="18" rx="3" fill="' + p[1] + '"/>'
    + '<rect x="66" y="70" width="54" height="192" rx="4" fill="' + p[0] + '"/>'
    + '<rect x="66" y="70" width="14" height="192" fill="' + p[1] + '"/>'
    + '<rect x="66" y="60" width="196" height="36" rx="5" fill="' + p[2] + '"/>'
    + '<rect x="220" y="96" width="66" height="74" rx="6" fill="' + p[1] + '"/>'
    + '<rect x="236" y="112" width="34" height="10" rx="4" fill="' + p[3] + '"/>'
    + '<rect x="236" y="128" width="34" height="10" rx="4" fill="' + p[3] + '"/>'
    + '<rect x="242" y="170" width="22" height="34" fill="' + p[0] + '"/>'
    + '<rect x="250" y="204" width="6" height="34" rx="2" fill="' + p[3] + '"/>'
    + '<rect x="96" y="150" width="150" height="14" rx="4" fill="' + p[2] + '"/>'
    + '<rect x="96" y="176" width="128" height="82" rx="5" fill="' + p[0] + '"/>'
    + '<rect x="104" y="184" width="112" height="12" rx="3" fill="' + p[2] + '"/>'
    + '<circle cx="150" cy="232" r="16" fill="none" stroke="' + p[3] + '" stroke-width="5"/>'
    + '<circle cx="196" cy="232" r="16" fill="none" stroke="' + p[3] + '" stroke-width="5"/>'
    + '</svg>';
}

/* ---------- Данные каталога ---------- */
const CATS = {
  universal: 'Универсальные станки',
  cnc: 'Станки с ЧПУ',
  vertical: 'Вертикальные станки',
  horizontal: 'Горизонтальные станки'
};

const PRODUCTS = [
  { id: 'fs-500u', name: 'ФС-500У', cat: 'universal', price: 950000, img: 'https://ovto.ru/media/product/x6132-x6140-1_u9UvyRn.jpg', hit: true, power: 5.5, desc: 'Универсальный консольный фрезерный станок для обработки корпусных деталей.', specs: { 'Рабочий стол': '1270 × 254 мм', 'Перемещение по X': '800 мм', 'Перемещение по Y': '400 мм', 'Перемещение по Z': '400 мм', 'Частота вращения шпинделя': '40–2000 об/мин', 'Мощность': '5.5 кВт', 'Масса': '2100 кг' } },
  { id: 'fs-630u', name: 'ФС-630У', cat: 'universal', price: 1200000, img: 'https://avatars.mds.yandex.net/i?id=858e5678b6307f7c3a18872ad92cce1a_l-5112030-images-thumbs&n=13', hit: true, power: 7.5, desc: 'Универсальный станок повышенной точности с расширенным столом.', specs: { 'Рабочий стол': '1400 × 320 мм', 'Перемещение по X': '900 мм', 'Перемещение по Y': '420 мм', 'Перемещение по Z': '450 мм', 'Частота вращения шпинделя': '35–1800 об/мин', 'Мощность': '7.5 кВт', 'Масса': '2700 кг' } },
  { id: 'fs-800', name: 'ФС-800', cat: 'universal', price: 1450000, img: 'https://avatars.mds.yandex.net/i?id=106cde8645f03a63cf4416db07557b3f_l-5236455-images-thumbs&n=13', power: 11, desc: 'Крупногабаритный универсальный станок для тяжёлых заготовок.', specs: { 'Рабочий стол': '1600 × 400 мм', 'Перемещение по X': '1000 мм', 'Перемещение по Y': '450 мм', 'Перемещение по Z': '500 мм', 'Частота вращения шпинделя': '30–1500 об/мин', 'Мощность': '11 кВт', 'Масса': '3400 кг' } },
  { id: 'fs-500p', name: 'ФС-500П', cat: 'vertical', price: 890000, img: 'https://alphamachine.ru/wp-content/uploads/2022/09/x7150w.jpg', power: 5.5, desc: 'Вертикальный консольный станок с поворотной головкой.', specs: { 'Рабочий стол': '1250 × 250 мм', 'Перемещение по X': '700 мм', 'Перемещение по Y': '360 мм', 'Перемещение по Z': '400 мм', 'Частота вращения шпинделя': '45–2000 об/мин', 'Мощность': '5.5 кВт', 'Масса': '1950 кг' } },
  { id: 'fs-630p', name: 'ФС-630П', cat: 'vertical', price: 1150000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Vertikaalne%20freespink.jpg?width=800', new: true, power: 7.5, desc: 'Вертикальный станок с бесконечной поворотной головкой и цифровым отсчётом.', specs: { 'Рабочий стол': '1400 × 320 мм', 'Перемещение по X': '880 мм', 'Перемещение по Y': '400 мм', 'Перемещение по Z': '450 мм', 'Частота вращения шпинделя': '40–1800 об/мин', 'Мощность': '7.5 кВт', 'Масса': '2600 кг' } },
  { id: 'fs-4cnc', name: 'ФС-4ЧПУ', cat: 'cnc', price: 2400000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/CNC%20milling%20machine.jpg?width=800', hit: true, power: 11, desc: 'Компактный обрабатывающий центр с ЧПУ и магазином на 12 инструментов.', specs: { 'Рабочий стол': '900 × 500 мм', 'Перемещение по X': '800 мм', 'Перемещение по Y': '500 мм', 'Перемещение по Z': '550 мм', 'Частота вращения шпинделя': '60–8000 об/мин', 'Мощность': '11 кВт', 'Масса': '4200 кг' } },
  { id: 'fs-6cnc', name: 'ФС-6ЧПУ', cat: 'cnc', price: 3100000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sharp%203%20Axis%20Vertical%20Mill%20CNC%20Converted.jpg?width=800', new: true, power: 15, desc: 'Обрабатывающий центр с ЧПУ для серийного производства.', specs: { 'Рабочий стол': '1200 × 600 мм', 'Перемещение по X': '1050 мм', 'Перемещение по Y': '600 мм', 'Перемещение по Z': '600 мм', 'Частота вращения шпинделя': '60–10000 об/мин', 'Мощность': '15 кВт', 'Масса': '5600 кг' } },
  { id: 'fs-8cnc', name: 'ФС-8ЧПУ', cat: 'cnc', price: 4200000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/VMC%2040C%20milling%20machine%20during%20the%20%22Armiya%202023%22%20exhibition%20(front%20view).jpg?width=800', power: 22, desc: 'Флагманский центр с ЧПУ: пятая ось, автоматическая смена паллет.', specs: { 'Рабочий стол': '1500 × 800 мм', 'Перемещение по X': '1300 мм', 'Перемещение по Y': '800 мм', 'Перемещение по Z': '700 мм', 'Частота вращения шпинделя': '50–12000 об/мин', 'Мощность': '22 кВт', 'Масса': '8200 кг' } },
  { id: 'fs-630g', name: 'ФС-630Г', cat: 'horizontal', price: 1050000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Horizontal%20milling%20machine.JPG?width=800', power: 7.5, desc: 'Горизонтальный станок для обработки пазов, уступов и граней.', specs: { 'Рабочий стол': '1250 × 320 мм', 'Перемещение по X': '850 мм', 'Перемещение по Y': '380 мм', 'Перемещение по Z': '400 мм', 'Частота вращения шпинделя': '31–1600 об/мин', 'Мощность': '7.5 кВт', 'Масса': '2500 кг' } },
  { id: 'fs-800g', name: 'ФС-800Г', cat: 'horizontal', price: 1380000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Double%20side%20horizontal%20cnc%20milling%20machine%202.jpg?width=800', power: 11, desc: 'Горизонтальный станок повышенной мощности с поворотным столом.', specs: { 'Рабочий стол': '1600 × 400 мм', 'Перемещение по X': '1100 мм', 'Перемещение по Y': '420 мм', 'Перемещение по Z': '450 мм', 'Частота вращения шпинделя': '28–1400 об/мин', 'Мощность': '11 кВт', 'Масса': '3300 кг' } },
  { id: 'fs-500m', name: 'ФС-500М', cat: 'universal', price: 780000, img: 'https://avatars.mds.yandex.net/i?id=106cde8645f03a63cf4416db07557b3f_l-5236455-images-thumbs&n=13', new: true, power: 4, desc: 'Модернизированная базовая модель для небольших цехов и мастерских.', specs: { 'Рабочий стол': '1120 × 250 мм', 'Перемещение по X': '630 мм', 'Перемещение по Y': '320 мм', 'Перемещение по Z': '380 мм', 'Частота вращения шпинделя': '50–2200 об/мин', 'Мощность': '4 кВт', 'Масса': '1700 кг' } },
  { id: 'fs-630m', name: 'ФС-630М', cat: 'vertical', price: 1020000, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sharp%203%20Axis%20Vertical%20Mill%20Full%20View.jpg?width=800', power: 7.5, desc: 'Вертикальный станок с наклоняемой головкой под 45°.', specs: { 'Рабочий стол': '1350 × 300 мм', 'Перемещение по X': '820 мм', 'Перемещение по Y': '380 мм', 'Перемещение по Z': '430 мм', 'Частота вращения шпинделя': '40–1900 об/мин', 'Мощность': '7.5 кВт', 'Масса': '2350 кг' } }
];

const getP = id => PRODUCTS.find(p => p.id === id);
const catName = c => CATS[c] || c;

/* ---------- Корзина и избранное ---------- */
let cart = store.get('fz_cart', {});
let fav = store.get('fz_fav', []);
let user = store.get('fz_user', null);

const cartCount = () => Object.values(cart).reduce((s, n) => s + n, 0);
const cartSum = () => Object.entries(cart).reduce((s, [id, n]) => s + (getP(id)?.price || 0) * n, 0);

/* Суммарный вес заказа — паспортные массы станков с учётом количества */
function cartWeight() {
  return Object.entries(cart).reduce((s, [id, n]) => {
    const p = getP(id);
    const m = p && p.specs && p.specs['Масса'] ? num2(p.specs['Масса']) : 0;
    return s + m * n;
  }, 0);
}

function saveCart() { store.set('fz_cart', cart); updateBadge(); }

function updateBadge() {
  $$('.cart-badge').forEach(b => {
    const n = cartCount();
    b.textContent = n;
    b.classList.toggle('is-empty', n === 0);
    if (n > 0) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  });
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  toast('«' + getP(id).name + '» добавлен в корзину');
}

function toggleFav(id) {
  fav = fav.includes(id) ? fav.filter(f => f !== id) : [...fav, id];
  store.set('fz_fav', fav);
  $$('.p-card__fav').forEach(b => b.classList.toggle('is-active', fav.includes(b.dataset.fav)));
  /* Живое обновление: каталог в режиме «Избранные», страница избранного и счётчик */
  document.dispatchEvent(new CustomEvent('favchange', { detail: id }));
}

/* Общий обработчик сердечек — работает на любой странице и переживает перерисовку */
document.addEventListener('click', e => {
  const fb = e.target.closest('.p-card__fav');
  if (!fb) return;
  const id = fb.dataset.fav;
  toggleFav(id);
  toast(fav.includes(id) ? 'Добавлено в избранное' : 'Удалено из избранного');
});

/* ---------- Карточка товара ---------- */
function pCard(p) {
  return '<article class="p-card reveal">'
    + '<div class="p-card__wrap">'
    + '<button class="p-card__fav' + (fav.includes(p.id) ? ' is-active' : '') + '" data-fav="' + p.id + '" aria-label="В избранное">' + I.heart + '</button>'
    + '<div class="p-card__visual"><a href="#" data-qv="' + p.id + '">' + machineImg(p) + '</a></div>'
    + '</div>'
    + '<div class="p-card__body">'
    + '<span class="p-card__cat">' + catName(p.cat) + '</span>'
    + '<span class="p-card__name"><a href="#" data-qv="' + p.id + '">' + p.name + '</a></span>'
    + (p.hit ? '<span class="badge badge--blue" style="align-self:flex-start">Хит</span>' : p.new ? '<span class="badge badge--green" style="align-self:flex-start">Новинка</span>' : '')
    + '<span class="p-card__price">' + money(p.price) + '</span>'
    + '<a class="btn btn--primary btn--block p-card__btn" href="#" data-qv="' + p.id + '">Подробнее</a>'
    + '</div></article>';
}

/* ---------- Быстрый просмотр карточки товара ---------- */
let qvProduct = null;

function ensureQv() {
  let m = $('#qvModal');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'qvModal';
  m.className = 'qv';
  m.innerHTML = '<div class="qv__backdrop" data-qvclose></div>'
    + '<div class="qv__card" role="dialog" aria-modal="true">'
    + '<button class="qv__close" type="button" data-qvclose aria-label="Закрыть">' + I.close + '</button>'
    + '<div class="qv__body"></div>'
    + '</div>';
  document.body.appendChild(m);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('is-open')) closeQuickView(); });
  return m;
}

function openQuickView(id) {
  const p = getP(id);
  if (!p) return;
  qvProduct = p;
  const m = ensureQv();
  const spec = Object.entries(p.specs).map(([k, v]) => '<tr><td>' + k + ':</td><td>' + v + '</td></tr>').join('');
  m.querySelector('.qv__body').innerHTML =
    '<div class="qv__wrap">'
    + '<button class="p-card__fav' + (fav.includes(p.id) ? ' is-active' : '') + '" data-fav="' + p.id + '" aria-label="В избранное">' + I.heart + '</button>'
    + '<div class="qv__visual">' + machineImg(p) + '</div>'
    + '</div>'
    + '<div class="qv__info">'
    + '<span class="p-card__cat">' + catName(p.cat) + '</span>'
    + '<h3 class="qv__name">' + p.name + '</h3>'
    + (p.hit ? '<span class="badge badge--blue">Хит</span>' : p.new ? '<span class="badge badge--green">Новинка</span>' : '')
    + '<div class="qv__price">' + money(p.price) + '</div>'
    + '<p class="qv__desc">' + p.desc + '</p>'
    + '<table class="qv__specs"><tbody>' + spec + '</tbody></table>'
    + '<div class="qv__actions">'
    + '<button class="btn btn--primary" type="button" data-qcart="' + p.id + '">В корзину</button>'
    + '</div>'
    + '</div>';
  m.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => m.classList.add('is-in'), 20);
}

function closeQuickView() {
  const m = $('#qvModal');
  if (!m) return;
  m.classList.remove('is-in');
  setTimeout(() => { m.classList.remove('is-open'); document.body.style.overflow = ''; }, 220);
}

/* Делегированные клики: открытие карточки, корзина из карточки, закрытие */
document.addEventListener('click', e => {
  const forgot = e.target.closest('[data-forgot]');
  if (forgot) { e.preventDefault(); return; }
  const more = e.target.closest('[data-qv]');
  if (more) { e.preventDefault(); openQuickView(more.dataset.qv); return; }
  const qcart = e.target.closest('[data-qcart]');
  if (qcart) { addToCart(qcart.dataset.qcart); return; }
  if (e.target.closest('[data-qvclose]')) closeQuickView();
});

/* ---------- Поиск ---------- */
function initSearch() {
  const panel = $('#searchPanel'), input = $('#searchInput'), list = $('#searchSuggest');
  if (!panel) return;
  const open = () => { panel.classList.add('is-open'); setTimeout(() => input.focus(), 60); };
  const close = () => { panel.classList.remove('is-open'); input.value = ''; list.innerHTML = ''; };
  const tog = $('#searchToggle');
  if (tog) tog.addEventListener('click', () => panel.classList.contains('is-open') ? close() : open());
  const closer = $('#searchClose');
  if (closer) closer.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => { if (panel.classList.contains('is-open') && !panel.contains(e.target) && e.target !== tog && !tog.contains(e.target)) close(); });

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { list.innerHTML = ''; return; }
    const hits = PRODUCTS.filter(p => (p.name + ' ' + catName(p.cat) + ' ' + p.desc).toLowerCase().includes(q)).slice(0, 5);
    list.innerHTML = hits.map(p =>
      '<a href="#" data-qv="' + p.id + '"><span class="search-suggest__img">' + machineImg(p) + '</span>'
      + '<span class="search-suggest__name">' + p.name + '</span>'
      + '<span class="search-suggest__price">' + money(p.price) + '</span></a>'
    ).join('') || '<a href="catalog.html?q=' + encodeURIComponent(q) + '"><span class="search-suggest__name">Ничего не найдено — открыть каталог</span></a>';
  });

  list.addEventListener('click', e => { if (e.target.closest('[data-qv]')) setTimeout(close, 0); });

  const form = $('#searchForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) location.href = 'catalog.html?q=' + encodeURIComponent(q);
  });
}

/* ---------- Слайдер ---------- */
function initSlider() {
  const sl = $('#slider');
  if (!sl) return;
  const track = $('#slides'), dots = $$('#slider .slider__dot');
  let idx = 0, timer;
  const go = i => {
    idx = (i + 3) % 3;
    track.style.transform = 'translateX(-' + idx * 100 + '%)';
    dots.forEach((d, j) => d.classList.toggle('is-active', j === idx));
  };
  const restart = () => { clearInterval(timer); timer = setInterval(() => go(idx + 1), 4000); };
  $('#slPrev')?.addEventListener('click', () => { go(idx - 1); restart(); });
  $('#slNext')?.addEventListener('click', () => { go(idx + 1); restart(); });
  dots.forEach((d, j) => d.addEventListener('click', () => { go(j); restart(); }));
  sl.addEventListener('click', e => {
    if (e.target.closest('a, button, .slider__dot')) return;
    go(idx + 1); restart();
  });
  let x0 = null;
  sl.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  sl.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) { go(idx + (dx < 0 ? 1 : -1)); restart(); }
    x0 = null;
  });
  restart();
}

/* ---------- Адрес в подвале — Тюмень на всех страницах ---------- */
function fixAddress() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue.includes('г. Москва')) {
      node.nodeValue = node.nodeValue.split('г. Москва').join('г. Тюмень');
    }
  }
}

/* ---------- График работы в подвале — строкой после адреса склада ---------- */
function addWorktime() {
  $$('footer, .footer').forEach(f => {
    if (f.textContent.includes('Режим работы')) return;
    const addr = $$('*', f).find(el => !el.children.length && el.textContent.includes('Промышленная'));
    if (!addr) return;
    const line = document.createElement('div');
    line.className = 'footer__contact js-worktime';
   line.style.cssText = 'display:flex;align-items:flex-start;gap:8px;font-size:14px;opacity:.85;';
   line.innerHTML = '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg><span>Режим работы: Пн–Сб 09:00–21:00,<br>Вс — выходной</span>';
    const block = addr.closest('.footer__contact');
    if (block) block.after(line); else addr.after(line);
  });
}

/* ---------- Прелоадер ---------- */
function initPreloader() {
  const pl = $('#preloader');
  if (!pl) return;
  const hide = () => pl.classList.add('is-hidden');
  window.addEventListener('load', () => setTimeout(hide, 350));
  setTimeout(hide, 2600);
}

/* ---------- Reveal при скролле — играет при каждом открытии страницы ---------- */
function initReveal() {
  /* На страницах без анимации (каталог) элементы показываются сразу */
  if (document.body.classList.contains('no-anim')) {
    $$('.reveal').forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    }
  }), { threshold: 0.12 });
  $$('.reveal').forEach((el, i) => {
    if (el.dataset.rvBound) return;
    el.dataset.rvBound = '1';
    /* каскад: элементы появляются с небольшой задержкой друг за другом */
    if (!el.style.transitionDelay) el.style.transitionDelay = (Math.min(i % 6, 5) * 90) + 'ms';
    io.observe(el);
  });
}
/* ---------- Бургер ---------- */
function initBurger() {
  const b = $('#burgerBtn'), m = $('#mobileMenu');
  if (!b) return;
  b.addEventListener('click', () => { b.classList.toggle('is-open'); m.classList.toggle('is-open'); });
}

/* ---------- Аккордеоны ---------- */
function initAccordions() {
  $$('.accordion__head').forEach(h => h.addEventListener('click', () => h.closest('.accordion').classList.toggle('is-open')));
}

/* ---------- Формы ---------- */
function initForms() {
  $$('form[data-validate]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('.field', f).forEach(fd => {
      const inp = $('input, textarea', fd);
      if (!inp) return;
      fd.classList.remove('is-error');
      const v = inp.value.trim();
      if (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) { fd.classList.add('is-error'); ok = false; }
      else if (inp.required && !v) { fd.classList.add('is-error'); ok = false; }
    });
    if (!ok) { toast('Проверьте выделенные поля', true); return; }
    f.dispatchEvent(new CustomEvent('form-ok', { bubbles: true }));
  }));
}

/* ============================================================
   Страницы
   ============================================================ */

/* Главная */
/* Счётчик цифр для блока статистики */
function animStat(el) {
  const txt = el.textContent;
  if (txt.includes('/')) return;
  const m = txt.match(/^(\d+)(.*)$/);
  if (!m) return;
  const target = +m[1], rest = m[2];
  const t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / 1200);
    el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + rest;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function pageHome() {
  initSlider();
  const grid = $('#homeProducts');
  if (!grid) return;
  const ids = ['fs-500u', 'fs-630u', 'fs-800', 'fs-500p', 'fs-630p', 'fs-4cnc'];
  grid.innerHTML = ids.map(id => pCard(getP(id))).join('');

  /* Анимация главной: проигрывается при каждом открытии страницы */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    $$('#slider .slide__inner').forEach(el => el.classList.add('hero-play'));
    if ($('.stats')) setTimeout(() => $$('.stats .stat b').forEach(b => animStat(b)), 900);
  }

  initReveal();
}

/* Каталог */
function pageCatalog() {
  const grid = $('#catalogGrid'), note = $('#foundNote');
  if (!grid) return;
  /* Каталог без анимации появления: карточки и блоки видны сразу.
     Флаг ставим только когда на странице реально есть каталог,
     чтобы анимации других страниц (главная, «О компании») не отключались */
  document.body.classList.add('no-anim');
  const params = new URLSearchParams(location.search);
  const state = { cat: params.get('cat') || 'all', q: params.get('q') || '', sort: 'asc', min: '', max: '', power: 'all', page: 1 };
  const perPage = 9;

  $$('.filters .side-link').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    state.cat = a.dataset.cat;
    $$('.filters .side-link').forEach(x => x.classList.toggle('is-active', x === a));
    state.page = 1; render();
  }));

  /* Счётчик избранного и живая перерисовка режима «Избранные» без перезагрузки */
  const favLink = $('.side-link[data-cat="fav"]');
  const updateFavLink = () => { if (favLink) favLink.innerHTML = 'Избранные <span class="fav-count">' + fav.length + '</span>'; };
  document.addEventListener('favchange', () => { updateFavLink(); if (state.cat === 'fav') { state.page = 1; render(); } });
  updateFavLink();
  $$('.filters .side-link').forEach(x => x.classList.toggle('is-active', x.dataset.cat === state.cat));

  $('#sortSel')?.addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('#priceMin')?.addEventListener('input', e => { state.min = e.target.value; state.page = 1; render(); });
  $('#priceMax')?.addEventListener('input', e => { state.max = e.target.value; state.page = 1; render(); });
  $('#powerSel')?.addEventListener('change', e => { state.power = e.target.value; state.page = 1; render(); });
  $('#catSearch')?.addEventListener('input', e => { state.q = e.target.value.trim(); state.page = 1; render(); });
  $('#resetFilters')?.addEventListener('click', () => {
    state.cat = 'all'; state.q = ''; state.min = ''; state.max = ''; state.power = 'all'; state.page = 1;
    $('#priceMin').value = ''; $('#priceMax').value = ''; $('#powerSel').value = 'all'; $('#catSearch').value = '';
    $$('.filters .side-link').forEach(x => x.classList.toggle('is-active', x.dataset.cat === 'all'));
    render(); toast('Фильтры сброшены');
  });

  function render() {
    let list = state.cat === 'fav' ? PRODUCTS.filter(p => fav.includes(p.id))
      : PRODUCTS.filter(p => state.cat === 'all' || p.cat === state.cat);
    if (state.q) list = list.filter(p => (p.name + ' ' + catName(p.cat)).toLowerCase().includes(state.q.toLowerCase()));
    if (state.min) list = list.filter(p => p.price >= +state.min);
    if (state.max) list = list.filter(p => p.price <= +state.max);
    if (state.power !== 'all') {
      const lim = { s: p => p.power <= 7.5, m: p => p.power > 7.5 && p.power <= 15, l: p => p.power > 15 }[state.power];
      list = list.filter(lim);
    }
    const sorts = {
      asc: (a, b) => a.price - b.price,
      desc: (a, b) => b.price - a.price,
    };
    list.sort(sorts[state.sort] || sorts.asc);

    note.textContent = 'Найдено: ' + list.length;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    state.page = Math.min(state.page, pages);
    const slice = list.slice((state.page - 1) * perPage, state.page * perPage);

    grid.innerHTML = slice.length ? slice.map(pCard).join('')
      : '<div class="empty-note" style="grid-column:1/-1">Под ваш фильтр ничего не нашлось — попробуйте ослабить условия или сбросить фильтры.</div>';

    const pg = $('#pagination');
    pg.innerHTML = pages > 1
      ? '<button class="page-btn" data-go="' + (state.page - 1) + '" ' + (state.page === 1 ? 'disabled' : '') + '>‹</button>'
        + Array.from({ length: pages }, (_, i) => '<button class="page-btn' + (i + 1 === state.page ? ' is-active' : '') + '" data-go="' + (i + 1) + '">' + (i + 1) + '</button>').join('')
        + '<button class="page-btn" data-go="' + (state.page + 1) + '" ' + (state.page === pages ? 'disabled' : '') + '>›</button>'
      : '';
    $$('.page-btn', pg).forEach(b => b.addEventListener('click', () => { state.page = +b.dataset.go; render(); window.scrollTo({ top: 260, behavior: 'smooth' }); }));
    initReveal();
  }

  render();
}


/* Корзина */
function pageCart() {
  const root = $('#cartRoot');
  if (!root) return;
  function render() {
    updateBadge();
    const ids = Object.keys(cart);
    if (!ids.length) {
      root.innerHTML = '<div class="empty-note">Корзина пуста. <a href="catalog.html" style="color:var(--brand);font-weight:700">Перейти в каталог</a></div>';
      return;
    }
    const rows = ids.map(id => {
      const p = getP(id);
      return '<tr><td class="cart-table__img">' + machineImg(p) + '</td>'
        + '<td class="cart-table__name"><a href="#" data-qv="' + id + '">' + p.name + '</a><div style="font-size:12.5px;color:var(--muted)">' + catName(p.cat) + '</div></td>'
        + '<td>' + money(p.price) + '</td>'
        + '<td><span class="qty"><button data-dec="' + id + '">−</button><span>' + cart[id] + '</span><button data-inc="' + id + '">+</button></span></td>'
        + '<td><b>' + money(p.price * cart[id]) + '</b></td>'
        + '<td><button class="del-btn" data-del="' + id + '" aria-label="Удалить">' + I.trash + '</button></td></tr>';
    }).join('');
    root.innerHTML = '<div class="cart-wrap"><table class="cart-table"><thead><tr><th colspan="2">Товар</th><th>Цена</th><th>Количество</th><th>Сумма</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      + '<div class="cart-total">Итого: <b>' + money(cartSum()) + '</b></div>'
      + '<div class="cart-actions"><a class="btn btn--outline" href="catalog.html">Продолжить покупки</a><button class="btn btn--primary" id="checkoutBtn">Оформить заказ</button></div>'
;

    $$('[data-inc]').forEach(b => b.addEventListener('click', () => { cart[b.dataset.inc]++; saveCart(); render(); }));
    $$('[data-dec]').forEach(b => b.addEventListener('click', () => { cart[b.dataset.dec] = Math.max(1, cart[b.dataset.dec] - 1); saveCart(); render(); }));
    $$('[data-del]').forEach(b => b.addEventListener('click', () => { delete cart[b.dataset.del]; saveCart(); render(); toast('Станок убран из корзины'); }));
    $('#checkoutBtn').addEventListener('click', () => {
      /* Товары из корзины запоминаются и попадут в заявку на доставку */
      store.set('fz_pending_delivery', Object.entries(cart).map(([pid, n]) => getP(pid).name + ' × ' + n));
      store.set('fz_cart_sum', cartSum());
      /* Общий вес заказа — по паспортным массам станков из характеристик */
      store.set('fz_cart_weight', cartWeight());
      /* Не вошёл в личный кабинет — отправляем на страницу входа */
      if (!user) {
        toast('Войдите в личный кабинет, чтобы оформить заказ', true);
        location.href = 'login.html';
        return;
      }
      location.href = 'delivery.html';
    });
  }
  render();
}

/* Кабинет */
function pageCabinet() {
  const root = $('#profileForm');
  if (!root) return;
  if (!user) { location.href = 'login.html'; return; }
  $('#cabName').textContent = user.name || 'Пользователь';
  $('#cabMail').textContent = user.email || '';

  $('#fName').value = user.name || '';
  $('#fMail').value = user.email || '';
  $('#fPhone').value = user.phone || '';
  if ($('#fOrg')) $('#fOrg').value = user.org || '';
  $('#profileForm').addEventListener('form-ok', () => {
    user = { ...user, name: $('#fName').value.trim(), email: $('#fMail').value.trim(), phone: $('#fPhone').value.trim(), org: $('#fOrg') ? $('#fOrg').value.trim() : (user.org || '') };
    store.set('fz_user', user);
    $('#cabName').textContent = user.name;
    $('#cabMail').textContent = user.email;
    toast('Изменения сохранены');
  });

  const orders = store.get('fz_orders', []);
  $('#ordersPanel').innerHTML = orders.length
    ? orders.map(o => { const dsum = (typeof o.del === 'number') ? o.del : ((typeof o.sum === 'number') ? o.sum : num2(o.sum)); const total = (typeof o.sum === 'number') ? o.sum : num2(o.sum);
        return '<div class="order-row"><b>' + o.id + '</b><span>' + o.date + '</span><span>' + o.items.join(', ') + '</span><span class="order-row__del">Доставка: ' + money(dsum) + '</span><b>' + money(total) + '</b><span class="badge badge--blue">В обработке</span></div>'; }).join('')
    : '<div class="empty-note">Заказов пока нет. <a href="catalog.html" style="color:var(--brand);font-weight:700">Выбрать станок</a></div>';

  $('#favPanel').innerHTML = fav.length
    ? fav.map(id => { const p = getP(id); return '<div class="fav-row"><span class="fav-row__img">' + machineImg(p) + '</span><b><a href="#" data-qv="' + id + '" style="text-decoration:none">' + p.name + '</a></b><span class="fav-row__price">' + money(p.price) + '</span><button class="del-btn" data-favdel="' + id + '">' + I.trash + '</button></div>'; }).join('')
    : '<div class="empty-note">В избранном пусто. Нажмите сердечко на карточке станка.</div>';
  $$('[data-favdel]').forEach(b => b.addEventListener('click', () => {
    toggleFav(b.dataset.favdel);
    toast('Удалено из избранного');
    pageCabinet();
  }));

  $$('.cab-tab-btn').forEach(b => b.addEventListener('click', () => {
    $$('.cab-tab-btn').forEach(x => x.classList.remove('is-active'));
    b.classList.add('is-active');
    $$('.cab-panel').forEach(pn => pn.classList.remove('is-active'));
    $('#' + b.dataset.tab).classList.add('is-active');
  }));
  $('#logoutBtn').addEventListener('click', () => {
    ['fz_user', 'fz_cart', 'fz_cart_sum', 'fz_cart_weight', 'fz_fav', 'fz_orders', 'fz_pending_delivery'].forEach(k => store.del(k));
    user = null; cart = {}; fav = []; updateBadge();
    toast('Вы вышли из аккаунта');
    location.href = 'login.html';
  });
}


/* Модальное окно входа/регистрации — по центру экрана */
function showAuthModal(title, msg) {
  const ov = document.createElement('div');
  ov.className = 'auth-modal';
  ov.innerHTML = '<div class="auth-modal__backdrop"></div>'
    + '<div class="auth-modal__card" role="dialog" aria-modal="true">'
    + '<h3 class="auth-modal__title">' + title + '</h3>'
    + '<p class="auth-modal__msg">' + msg + '</p>'
    + '<button class="btn btn--primary auth-modal__btn" type="button">Продолжить</button>'
    + '</div>';
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => ov.classList.add('is-in'));
  const close = () => { ov.classList.remove('is-in'); setTimeout(() => { ov.remove(); document.body.style.overflow = ''; }, 220); location.href = 'cabinet.html'; };
  ov.querySelector('.auth-modal__btn').addEventListener('click', close);
  ov.querySelector('.auth-modal__backdrop').addEventListener('click', close);
}

/* Вход */
function pageLogin() {
  if (!$('#loginForm')) return; /* формы нет на этой странице — выходим, не роняя скрипт */
  $('#loginForm').addEventListener('form-ok', () => {
    user = { name: 'Иван Иванов', email: $('#lMail').value.trim(), phone: '+7 (900) 123-45-67' };
    store.set('fz_user', user);
    showAuthModal('Вы вошли в свой аккаунт', 'Добро пожаловать, ' + (user.name || '') + '! Рады видеть вас снова.');
  });
}

/* Регистрация */
function pageRegister() {
  if (!$('#regForm') || !$('#regBtn')) return; /* форм нет на этой странице — выходим, не роняя скрипт */
  $('#regForm').addEventListener('submit', e => e.preventDefault());
  $('#regBtn').addEventListener('click', () => {
    const v = s => $(s).value.trim();
    const mark = (el, on) => el.closest('.field').classList.toggle('is-error', on);
    $$('#regForm .field').forEach(f => f.classList.remove('is-error'));
    let ok = true;
    ['#rName', '#rSurname'].forEach(s => { if (!v(s)) { mark($(s), true); ok = false; } });
    if (!/^(\+?\d[\d\s()-]{8,})$/.test(v('#rPhone'))) { mark($('#rPhone'), true); ok = false; }
    if (!/^\S+@\S+\.\S+$/.test(v('#rMail'))) { mark($('#rMail'), true); ok = false; }
    if (v('#rPass').length < 6) { mark($('#rPass'), true); ok = false; }
    if (v('#rPass2') !== v('#rPass') || !v('#rPass2')) { mark($('#rPass2'), true); ok = false; }
    if (!$('#rAgree').checked) { $('#agreeField').classList.add('is-error'); ok = false; }
    if (!ok) { toast('Проверьте выделенные поля', true); return; }
    const org = v('#rOrg');
    user = { name: v('#rName') + ' ' + v('#rSurname'), email: v('#rMail'), phone: v('#rPhone'), org: org };
    store.set('fz_user', user);
    showAuthModal('ВЫ ЗАРЕГИСТРИРОВАНЫ', 'Аккаунт создан. Добро пожаловать, ' + (user.name || '') + (user.org ? ' (' + user.org + ')' : '') + '!');
  });
}

/* Калькулятор доставки */
function pageDelivery() {
  const calc = $('#calcForm');
  if (!calc) return;

  const price = { tyumen: [0, 0, 0, 0], ural: [3000, 5000, 8000, 12000], euro: [5000, 8000, 12000, 18000], far: [15000, 22000, 30000, 40000] };
  const days = { tyumen: ['в день отправки', 'в день отправки', 'в день отправки', 'в день отправки'], ural: ['1–3 дня', '2–4 дня', '3–5 дней', '4–6 дней'], euro: ['3–5 дней', '4–6 дней', '5–7 дней', '6–8 дней'], far: ['5–7 дней', '6–8 дней', '8–10 дней', '9–12 дней'] };
  const zoneNames = { tyumen: 'Тюмень и пригород', ural: 'Урал и Сибирь', euro: 'Европейская часть России', far: 'Дальний Восток' };
  const dDate = $('#dDate'), dTime = $('#dTime');

  /* Минимум — завтрашний день, он же выбран по умолчанию */
  const minDate = new Date(); minDate.setDate(minDate.getDate() + 1);
  const iso = dt => dt.toISOString().slice(0, 10);
  dDate.min = iso(minDate);
  dDate.value = dDate.min;

  const fmt = s2 => {
    const parts = s2.split('-');
    return parts[2] + '.' + parts[1] + '.' + parts[0];
  };

  /* Зона определяется по выбранному городу */
  function detectZone() {
    const city = ($('#dAddr').value || '').trim();
    if (city === 'Тюмень') return 'tyumen';
    if (city === 'Пермь') return 'ural';
    if (city === 'Архангельск' || city === 'Москва') return 'euro';
    if (city === 'Владивосток') return 'far';
    return 'tyumen';
  }

  /* Плашка с адресом склада — появляется при самовывозе */
  const methodField = $('#dMethod').closest('.field');
  let plate = $('#pickupPlate');
  if (!plate && methodField) {
    plate = document.createElement('div');
    plate.id = 'pickupPlate';
    plate.style.cssText = 'display:none;margin:10px 0 4px;padding:12px 14px;background:#F0F6FD;border:1px solid #D7E5F8;border-radius:10px;font-size:14.5px;line-height:1.5;';
    plate.innerHTML = '<b>Склад отгрузки:</b> г. Тюмень, ул. Промышленная, д. 1<br>с 09:00 до 21:00, Вс — выходной';
    methodField.after(plate);
  }

  /* Пересчёт сразу при любом изменении полей */
  function recalc() {
    const zone = detectZone(), w = +$('#dWeight').value, m = $('#dMethod').value;
    if (plate) plate.style.display = m === 'pickup' ? 'block' : 'none';
    const hint = $('#zoneHint');
    if (hint) hint.textContent = 'Зона: ' + zoneNames[zone] + (zone === 'tyumen' ? ' — доставка бесплатно' : '');
    let val = 0;
    if (m === 'pickup') { val = 0; $('#cDays').textContent = 'самовывоз'; }
    else {
      val = Math.round(price[zone][w] * (m === 'object' ? 1.6 : 1) / 100) * 100;
      $('#cDays').textContent = days[zone][w] + (m === 'object' ? ' + 1 день' : '');
    }
    $('#cPrice').textContent = money(val);
    /* Сумма заказа = товары из корзины + стоимость доставки по зоне */
    const goods = store.get('fz_cart_sum', 0);
    if ($('#cGoods')) $('#cGoods').textContent = goods ? money(goods) : '—';
    if ($('#cTotal')) $('#cTotal').textContent = money(goods + val);
    $('#cDate').textContent = dDate.value ? fmt(dDate.value) : '—';
  }

  /* Вес станков определяется автоматически из корзины — по паспортным массам */
  const wSel = $('#dWeight'), wHint = $('#weightHint');
  const cartW = cartWeight() || store.get('fz_cart_weight', 0);
  if (cartW > 0) {
    const idx = cartW <= 3000 ? 0 : cartW <= 6000 ? 1 : cartW <= 10000 ? 2 : 3;
    wSel.value = String(idx);
    wSel.disabled = true;
    wSel.style.display = 'none';
    const auto = document.createElement('div');
    auto.className = 'weight-auto';
    auto.style.cssText = 'font-weight:400;font-size:15.5px;padding:10px 12px;background:#F3F6FB;border:1px solid #E3E9F2;border-radius:10px;';
    auto.textContent = cartW.toLocaleString('ru-RU') + ' кг';
    wSel.parentNode.insertBefore(auto, wSel);
    if (wHint) wHint.textContent = '';
  } else {
    wSel.disabled = false;
    if (wHint) wHint.textContent = 'Укажите вес — он учтётся в стоимости доставки';
  }

  ['#dAddr', '#dWeight', '#dMethod', '#dDate'].forEach(sel => {
    const el = $(sel);
    el.addEventListener(sel === '#dAddr' ? 'input' : 'change', () => {
      if (dDate.value && dDate.value < dDate.min) dDate.value = dDate.min;
      recalc();
    });
  });
  recalc();

  $('#calcOrder').addEventListener('click', () => {
    /* Не вошёл в личный кабинет — отправляем на страницу входа */
    if (!user) {
      toast('Войдите в личный кабинет, чтобы оформить заявку на доставку', true);
      location.href = 'login.html';
      return;
    }
    /* Сразу пересчитать и подсветить панель расчёта */
    recalc();
    const panel = $('.calc-result');
    if (panel) { panel.classList.remove('calc-flash'); void panel.offsetWidth; panel.classList.add('calc-flash'); }
    let ok = true;
    [['#dAddr', $('#dAddr').value.trim()], ['#dCompany', $('#dCompany').value.trim()],
     ['#dDate', dDate.value], ['#dTime', dTime.value]].forEach(pair => {
      const field = $(pair[0]).closest('.field');
      field.classList.toggle('is-error', !pair[1]);
      if (!pair[1]) ok = false;
    });
    if (!ok) { toast('Заполните компанию получателя, дату и время отгрузки', true); return; }
    $$('#calcForm .field').forEach(f => f.classList.remove('is-error'));
    const zone = detectZone();
    const items = store.get('fz_pending_delivery', null);
    const goods = store.get('fz_cart_sum', 0);
    const weightLabel = $('#dWeight').selectedOptions[0].textContent.trim()
      + (cartW ? ' — ' + cartW.toLocaleString('ru-RU') + ' кг' : '');
    const delPrice = $('#cPrice').textContent;
    openDeliveryModal({
      addr: $('#dAddr').value.trim(),
      company: $('#dCompany').value.trim(),
      name: $('#dName').value.trim(),
      zone: zoneNames[zone],
      weight: weightLabel,
      method: $('#dMethod').selectedOptions[0].textContent.trim(),
      date: fmt(dDate.value),
      slot: dTime.value,
      days: $('#cDays').textContent,
      price: delPrice,
      goods: goods,
      items: items || [],
      onConfirm() {
        store.set('deliveryOrder', { date: dDate.value, slot: dTime.value, addr: $('#dAddr').value.trim(),
          company: $('#dCompany').value.trim(), name: $('#dName').value.trim(), zone: zoneNames[zone],
          weight: weightLabel,
          method: $('#dMethod').selectedOptions[0].textContent.trim(), price: delPrice, days: $('#cDays').textContent,
          goods: goods, total: $('#cTotal') ? $('#cTotal').textContent : delPrice,
          items: items || [] });
        store.del('fz_pending_delivery');
        store.del('fz_cart_sum');
        store.del('fz_cart_weight');
        if (items) { if (typeof cart !== 'undefined' && Object.keys(cart).length) { cart = {}; saveCart(); updateBadge(); } }
        const num = 'Д-' + (100000 + Math.floor(Math.random() * 900000));
        const ords = store.get('fz_orders', []);
        const num2 = s => parseInt(String(s).replace(/\D/g, ''), 10) || 0;
        ords.push({ id: num, date: fmt(dDate.value) + ', ' + dTime.value,
          items: (items && items.length) ? items : [d.method],
          sum: num2($('#cTotal') ? $('#cTotal').textContent : delPrice),
          del: num2(delPrice) });
        store.set('fz_orders', ords);
        openSuccessModal({ num: num,
          date: fmt(dDate.value), slot: dTime.value, zone: zoneNames[zone],
          total: $('#cTotal') ? $('#cTotal').textContent : delPrice });
      }
    });
  });
}


/* Модальное окно подтверждения заявки на доставку */
function openDeliveryModal(d) {
  closeModal();
  const rows = [
    ['Куда отправляем', d.addr],
    ['Компания получателя', d.company + (d.name ? ' — ' + d.name : '')],
    ['Зона доставки', d.zone + ' — срок в пути ' + d.days],
    ['Вес станка', d.weight],
    ['Способ доставки', d.method],
    ['Дата и время отгрузки', d.date + ', ' + d.slot]
  ];
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,40,.6);display:flex;align-items:center;justify-content:center;z-index:1000;padding:16px;';
  ov.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="dvTitle" '
    + 'style="background:#fff;border-radius:14px;max-width:560px;width:100%;max-height:86vh;overflow:auto;box-shadow:0 20px 48px rgba(20,40,80,.25);">'
    + '<div class="modal__head"><h3 id="dvTitle">Заявка на доставку</h3>'
    + '<button class="modal__close" id="dvX" aria-label="Закрыть">&times;</button></div>'
    + '<div class="modal__body">'
    + (d.items.length ? '<p class="modal__cap">В заказе</p><ul class="modal__items">' + d.items.map(s => '<li>' + s + '</li>').join('') + '</ul>' : '')
    + rows.map(r => '<div class="modal__row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('')
    + '<div class="modal__sums">'
    + '<div class="modal__row"><span>Сумма станков</span><b>' + (d.goods ? money(d.goods) : '—') + '</b></div>'
    + '<div class="modal__row"><span>Стоимость доставки</span><b>' + d.price + '</b></div>'
    + '<div class="modal__row modal__row--total"><span>Итого с доставкой</span><b>' + (d.goods ? money(d.goods + (parseInt(d.price.replace(/[^0-9]/g, ''), 10) || 0)) : d.price) + '</b></div>'
    + '</div>'
    + '<p class="modal__note">Расчёт ориентировочный — менеджер подтвердит точную стоимость и согласует интервал отгрузки.</p>'
    + '</div>'
    + '<div class="modal__foot">'
    + '<button class="btn btn--outline" id="dvCancel">Отмена</button>'
    + '<button class="btn btn--primary" id="dvOk">Подтвердить заявку</button>'
    + '</div></div>';
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  const close = () => { ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', onKey);
  $('#dvX', ov).addEventListener('click', close);
  $('#dvCancel', ov).addEventListener('click', close);
  $('#dvOk', ov).addEventListener('click', () => { close(); d.onConfirm(); });
}
function closeModal() { document.querySelectorAll('.modal-overlay').forEach(m => m.remove()); document.body.style.overflow = ''; }

/* Модальное окно «Заявка принята» */
function openSuccessModal(d) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,40,.6);display:flex;align-items:center;justify-content:center;z-index:1001;padding:16px;';
  ov.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="okTitle" '
    + 'style="background:#fff;border-radius:14px;max-width:480px;width:100%;max-height:86vh;overflow:auto;box-shadow:0 20px 48px rgba(20,40,80,.25);text-align:center;padding:32px 28px;">'
    + '<div style="width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:#E7F6EE;display:flex;align-items:center;justify-content:center;">'
    + '<svg viewBox="0 0 24 24" style="width:34px;height:34px;stroke:#1FA05A;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;"><circle cx="12" cy="12" r="9"/><path d="m8.4 12.4 2.4 2.4 4.8-5.2"/></svg></div>'
    + '<h3 id="okTitle" style="font-size:24px;font-weight:800;margin:0 0 6px;">Заявка принята!</h3>'
    + '<p style="color:#6B7686;margin:0 0 18px;font-size:15px;">Менеджер свяжется с вами для подтверждения отгрузки.</p>'
    + '<div style="background:#F5F6F8;border-radius:10px;padding:16px 18px;margin-bottom:20px;text-align:left;font-size:15px;">'
    + '<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;"><span style="color:#6B7686;">Номер заявки</span><b>' + d.num + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;"><span style="color:#6B7686;">Отгрузка</span><b>' + d.date + ', ' + d.slot + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;"><span style="color:#6B7686;">Зона доставки</span><b>' + d.zone + '</b></div>'
    + '<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-top:1px solid #E3E8F0;margin-top:8px;padding-top:10px;"><span style="color:#6B7686;">Итого с доставкой</span><b style="color:#1D5FBF;">' + d.total + '</b></div>'
    + '</div>'
    + '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">'
    + '<button class="btn btn--primary" id="okCabinet" style="min-width:180px;">В личный кабинет</button>'
    + '<button class="btn btn--outline" id="okClose" style="min-width:120px;">Закрыть</button>'
    + '</div></div>';
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  const close = () => { ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', onKey);
  $('#okClose', ov).addEventListener('click', close);
  $('#okCabinet', ov).addEventListener('click', () => { close(); location.href = 'cabinet.html'; });
}

/* Контакты */
function pageContacts() {
  $('#contactForm')?.addEventListener('form-ok', () => {
    $('#contactForm').reset();
    toast('Сообщение отправлено! Ответим в течение рабочего дня');
  });
}

/* Страница «Избранное» — карточки товаров с живым обновлением */
function pageFavorites() {
  const root = $('#favRoot');
  if (!root) return;
  function render() {
    const list = PRODUCTS.filter(p => fav.includes(p.id));
    if (!list.length) {
      root.innerHTML = '<div class="empty-note">В избранном пока пусто. <a href="catalog.html" style="color:var(--brand);font-weight:700">Перейти в каталог</a> — нажимайте на сердечко на карточке станка, чтобы сохранить его здесь</div>';
      return;
    }
    root.innerHTML = '<div class="cat-grid">' + list.map(pCard).join('') + '</div>';
    initReveal();
  }
  document.addEventListener('favchange', render);
  render();
}

/* Инициализация */
document.addEventListener('DOMContentLoaded', () => {
  fixAddress();
  addWorktime();
  initPreloader();
  updateBadge();
  if (user) $$('a[href="login.html"]').forEach(l => l.setAttribute('href', 'cabinet.html'));
  initSearch();
  initBurger();
  initReveal();
  initAccordions();
  initForms();
  pageHome();
  pageCatalog();
  pageCart();
  pageFavorites();
  pageCabinet();
  pageLogin();
  pageRegister();
  pageDelivery();
  pageContacts();
});
