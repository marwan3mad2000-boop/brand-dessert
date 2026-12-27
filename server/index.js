'use strict';
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { db } = require('./db');

const app = express();
const PORT = process.env.PORT || 4173;
const DELIVERY_FEE = 15;
const FREE_DELIVERY_OVER = 150;
const MIN_ORDER = 60;

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), {
  maxAge: '1h',
  setHeaders(res, file) {
    if (/\.(webp|woff2)$/.test(file)) res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
  }
}));

const qMenu = db.prepare('SELECT slug,name,desc,price,category,img,tint,badge FROM items WHERE available=1 ORDER BY sort');
const qCats = db.prepare('SELECT key,label FROM categories ORDER BY sort');
const qItem = db.prepare('SELECT slug,name,price,available FROM items WHERE slug=?');
const qOrder = db.prepare('SELECT * FROM orders WHERE code=?');
const qOrderItems = db.prepare('SELECT slug,name,price,qty FROM order_items WHERE order_id=?');

app.get('/api/menu', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ items: qMenu.all(), categories: qCats.all() });
});

app.get('/api/orders/:code', (req, res) => {
  const order = qOrder.get(String(req.params.code).toUpperCase());
  if (!order) return res.status(404).json({ error: 'NOT_FOUND' });
  const items = qOrderItems.all(order.id);
  res.json({
    code: order.code, status: order.status, createdAt: order.created_at,
    subtotal: order.subtotal, delivery: order.delivery, total: order.total, items
  });
});

app.post('/api/orders', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const phone = String(b.phone || '').replace(/[\s-]/g, '');
  const area = String(b.area || '').trim();
  const address = String(b.address || '').trim();
  const note = String(b.note || '').trim().slice(0, 200);
  const items = Array.isArray(b.items) ? b.items : [];

  if (name.length < 3) return res.status(400).json({ error: 'BAD_NAME' });
  if (!/^01[0125]\d{8}$/.test(phone)) return res.status(400).json({ error: 'BAD_PHONE' });
  if (area.length < 2) return res.status(400).json({ error: 'BAD_AREA' });
  if (address.length < 8) return res.status(400).json({ error: 'BAD_ADDRESS' });
  if (!items.length || items.length > 30) return res.status(400).json({ error: 'BAD_ITEMS' });

  const lines = [];
  let subtotal = 0;
  for (const raw of items) {
    const slug = String(raw && raw.slug || '');
    const qty = Number(raw && raw.qty);
    if (!slug || !Number.isInteger(qty) || qty < 1 || qty > 20) return res.status(400).json({ error: 'BAD_ITEMS' });
    const item = qItem.get(slug);
    if (!item || !item.available) return res.status(400).json({ error: 'ITEM_UNAVAILABLE', slug });
    subtotal += item.price * qty;
    lines.push({ slug: item.slug, name: item.name, price: item.price, qty });
  }
  if (subtotal < MIN_ORDER) return res.status(400).json({ error: 'MIN_ORDER', min: MIN_ORDER });

  const delivery = subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  const createdAt = new Date().toISOString();

  const place = db.transaction(() => {
    let code = null;
    for (let i = 0; i < 12 && !code; i++) {
      const candidate = 'TH-' + crypto.randomBytes(3).toString('hex').slice(0, 4).toUpperCase();
      if (!qOrder.get(candidate)) code = candidate;
    }
    if (!code) throw new Error('CODE_GEN');
    const info = db.prepare(`INSERT INTO orders (code,name,phone,area,address,note,subtotal,delivery,total,status,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(code, name, phone, area, address, note, subtotal, delivery, total, 'received', createdAt);
    const insLine = db.prepare('INSERT INTO order_items (order_id,slug,name,price,qty) VALUES (?,?,?,?,?)');
    for (const l of lines) insLine.run(info.lastInsertRowid, l.slug, l.name, l.price, l.qty);
    return code;
  });

  let code;
  try { code = place(); }
  catch (err) { console.error('order failed', err); return res.status(500).json({ error: 'ORDER_FAILED' }); }

  res.status(201).json({
    code, status: 'received', subtotal, delivery, total,
    items: lines, eta: '٤٠ لـ ٥٥ دقيقة'
  });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'NOT_FOUND' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`تحفة على http://localhost:${PORT}`);
});
