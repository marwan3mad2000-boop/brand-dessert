'use strict';
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'tohfa.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  desc TEXT NOT NULL,
  price INTEGER NOT NULL,
  category TEXT NOT NULL,
  img TEXT NOT NULL,
  tint TEXT NOT NULL DEFAULT 'pink',
  badge TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  available INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS categories (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  note TEXT,
  subtotal INTEGER NOT NULL,
  delivery INTEGER NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'received',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
`);

const CATEGORIES = [
  { key: 'cups', label: 'كوبايات', sort: 1 },
  { key: 'oriental', label: 'حلويات شرقية', sort: 2 },
  { key: 'shakes', label: 'ميلك شيك', sort: 3 },
  { key: 'boxes', label: 'بوكسات', sort: 4 }
];

const ITEMS = [
  { slug: 'cup-pistachio', name: 'كوباية بستاشيو', desc: 'بستاشيو حقيقي مش نكهة، مع مكسرات مكسرة فوق.', price: 45, category: 'cups', img: 'flavour-pistachio.webp', tint: 'pist', badge: 'الأكثر طلبًا', sort: 1 },
  { slug: 'cup-rose', name: 'كوباية روز', desc: 'ورد بلدي وفراولة. حلو بس مش بزيادة.', price: 42, category: 'cups', img: 'flavour-rose.webp', tint: 'pink', badge: null, sort: 2 },
  { slug: 'cup-mango', name: 'كوباية مانجو', desc: 'مانجو موسمية، حلو طبيعي من غير سكر زيادة.', price: 40, category: 'cups', img: 'flavour-mango.webp', tint: 'cream', badge: null, sort: 3 },
  { slug: 'cup-choco', name: 'كوباية شوكولاتة بالبندق', desc: 'كاكاو غامق وبندق كامل في كل لقمة.', price: 48, category: 'cups', img: 'flavour-choco.webp', tint: 'pink', badge: null, sort: 4 },
  { slug: 'cup-konafa', name: 'كوباية كنافة', desc: 'كنافة مكسرة وقشطة تحت الإيس كريم.', price: 50, category: 'cups', img: 'flavour-konafa.webp', tint: 'pist', badge: 'جديد', sort: 5 },
  { slug: 'konafa-cream', name: 'كنافة بالقشطة', desc: 'تتجهز على الطلب، سخنة تحت شربات خفيف. تكفي اتنين.', price: 65, category: 'oriental', img: 'item-konafa.webp', tint: 'cream', badge: null, sort: 6 },
  { slug: 'waffle', name: 'وافل بالشوكولاتة', desc: 'وافل بلجيكي سخنة، شوكولاتة وفراولة فوق.', price: 70, category: 'oriental', img: 'item-waffle.webp', tint: 'pink', badge: null, sort: 7 },
  { slug: 'shake-pistachio', name: 'ميلك شيك بستاشيو', desc: 'تخين، بستاشيو حقيقي، وكريمة فوق. بالشفاطة.', price: 55, category: 'shakes', img: 'item-shake.webp', tint: 'pist', badge: null, sort: 8 },
  { slug: 'box-tohfa', name: 'بوكس تحفة', desc: '١٢ قطعة متنوعة: بستاشيو، روز، شوكولاتة. أحسن حاجة تاخدها لبيت حد.', price: 180, category: 'boxes', img: 'item-box.webp', tint: 'cream', badge: 'للأجازة', sort: 9 }
];

const seed = db.transaction(() => {
  const cCount = db.prepare('SELECT COUNT(*) AS n FROM categories').get().n;
  if (!cCount) {
    const ins = db.prepare('INSERT INTO categories (key,label,sort) VALUES (@key,@label,@sort)');
    CATEGORIES.forEach(c => ins.run(c));
  }
  const iCount = db.prepare('SELECT COUNT(*) AS n FROM items').get().n;
  if (!iCount) {
    const ins = db.prepare(`INSERT INTO items (slug,name,desc,price,category,img,tint,badge,sort)
      VALUES (@slug,@name,@desc,@price,@category,@img,@tint,@badge,@sort)`);
    ITEMS.forEach(i => ins.run(i));
  }
});
seed();

module.exports = { db };
