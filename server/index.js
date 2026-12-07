import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, initDatabase } from './db.js';
import { authenticate, requireRole, signToken } from './middleware/auth.js';

initDatabase();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const uploadsDir = path.resolve(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Дозволено завантажувати лише зображення'));
    }
  },
});

const VALID_ROLES = ['admin', 'shop_admin', 'customer'];
const VALID_ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash: _ignored, ...safe } = user;
  return safe;
}

function calcDiscountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone = '', address = '' } = req.body ?? {};
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: 'Вкажіть ім’я (мінімум 2 символи)' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ error: 'Вкажіть коректну електронну пошту' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Пароль має містити щонайменше 6 символів' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Користувач із такою поштою вже існує' });
  }

  const passwordHash = bcrypt.hashSync(String(password), 10);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, phone, address)
       VALUES (?, ?, ?, 'customer', ?, ?)`
    )
    .run(String(name).trim(), normalizedEmail, passwordHash, String(phone).trim(), String(address).trim());

  const user = db
    .prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  const token = signToken(user);
  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Введіть email та пароль' });
  }

  const userRow = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(String(email).trim().toLowerCase());

  if (!userRow || !bcrypt.compareSync(String(password), userRow.password_hash)) {
    return res.status(401).json({ error: 'Невірний email або пароль' });
  }

  const user = sanitizeUser(userRow);
  const token = signToken(user);
  res.json({ token, user });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

app.put('/api/auth/profile', authenticate, (req, res) => {
  const { name, phone = '', address = '', password } = req.body ?? {};
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ error: 'Ім’я має містити мінімум 2 символи' });
  }

  if (password && String(password).length < 6) {
    return res.status(400).json({ error: 'Новий пароль має містити щонайменше 6 символів' });
  }

  if (password) {
    const hash = bcrypt.hashSync(String(password), 10);
    db.prepare('UPDATE users SET name = ?, phone = ?, address = ?, password_hash = ? WHERE id = ?').run(
      String(name).trim(),
      String(phone).trim(),
      String(address).trim(),
      hash,
      req.user.id
    );
  } else {
    db.prepare('UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?').run(
      String(name).trim(),
      String(phone).trim(),
      String(address).trim(),
      req.user.id
    );
  }

  const updated = db
    .prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?')
    .get(req.user.id);
  res.json({ user: updated });
});

// Products routes
app.get('/api/products', (req, res) => {
  const { q = '', category = 'all', store = 'all', minDiscount = '0', maxPrice, sort = 'discount' } =
    req.query;

  const conditions = [];
  const params = [];

  if (category && category !== 'all') {
    conditions.push('category = ?');
    params.push(String(category));
  }
  if (store && store !== 'all') {
    conditions.push('store_id = ?');
    params.push(String(store));
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    conditions.push('(LOWER(title) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(description) LIKE ?)');
    params.push(like, like, like);
  }
  const minDiscNum = Number(minDiscount);
  if (!Number.isNaN(minDiscNum) && minDiscNum > 0) {
    conditions.push('discount_percent >= ?');
    params.push(minDiscNum);
  }
  if (maxPrice !== undefined && maxPrice !== '' && maxPrice !== 'all') {
    const maxP = Number(maxPrice);
    if (!Number.isNaN(maxP)) {
      conditions.push('price <= ?');
      params.push(maxP);
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  let orderBy = 'discount_percent DESC, price ASC';
  if (sort === 'price') orderBy = 'price ASC, discount_percent DESC';
  if (sort === 'newest') orderBy = 'id DESC';

  const rows = db.prepare(`SELECT * FROM products ${whereClause} ORDER BY ${orderBy}`).all(...params);
  res.json({ products: rows });
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Товар не знайдено' });
  }
  res.json({ product });
});

app.post('/api/products', authenticate, requireRole('shop_admin', 'admin'), (req, res) => {
  const {
    title,
    description = '',
    price,
    old_price,
    category = 'other',
    stock = 0,
    image_url = '',
    brand = '',
    unit = 'шт',
    store_id = 'atb',
    branch_id = 'atb-lviv-1',
    valid_until = '2026-12-31',
  } = req.body ?? {};

  const numPrice = Number(price);
  const numOldPrice = Number(old_price ?? price);
  const numStock = Number(stock);

  if (!title || String(title).trim().length < 2) {
    return res.status(400).json({ error: 'Вкажіть назву товару' });
  }
  if (Number.isNaN(numPrice) || numPrice <= 0) {
    return res.status(400).json({ error: 'Ціна повинна бути більшою за 0' });
  }

  const normalizedOldPrice = !Number.isNaN(numOldPrice) && numOldPrice >= numPrice ? numOldPrice : numPrice;
  const discountPercent = calcDiscountPercent(numPrice, normalizedOldPrice);

  const result = db
    .prepare(
      `INSERT INTO products (
        title, description, price, old_price, discount_percent,
        category, stock, image_url, brand, unit, store_id, branch_id, valid_until
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(title).trim(),
      String(description).trim(),
      numPrice,
      normalizedOldPrice,
      discountPercent,
      String(category),
      Number.isNaN(numStock) ? 0 : Math.max(0, Math.floor(numStock)),
      String(image_url).trim(),
      String(brand).trim(),
      String(unit).trim() || 'шт',
      String(store_id),
      String(branch_id),
      String(valid_until)
    );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ product: created });
});

app.put('/api/products/:id', authenticate, requireRole('shop_admin', 'admin'), (req, res) => {
  const productId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!existing) {
    return res.status(404).json({ error: 'Товар не знайдено' });
  }

  const {
    title = existing.title,
    description = existing.description,
    price = existing.price,
    old_price = existing.old_price,
    category = existing.category,
    stock = existing.stock,
    image_url = existing.image_url,
    brand = existing.brand,
    unit = existing.unit,
    store_id = existing.store_id,
    branch_id = existing.branch_id,
    valid_until = existing.valid_until,
  } = req.body ?? {};

  const numPrice = Number(price);
  const numOldPrice = Number(old_price);
  const numStock = Number(stock);

  if (!title || String(title).trim().length < 2) {
    return res.status(400).json({ error: 'Вкажіть назву товару' });
  }
  if (Number.isNaN(numPrice) || numPrice <= 0) {
    return res.status(400).json({ error: 'Ціна повинна бути більшою за 0' });
  }

  const normalizedOldPrice = !Number.isNaN(numOldPrice) && numOldPrice >= numPrice ? numOldPrice : numPrice;
  const discountPercent = calcDiscountPercent(numPrice, normalizedOldPrice);

  db.prepare(
    `UPDATE products
     SET title = ?, description = ?, price = ?, old_price = ?, discount_percent = ?,
         category = ?, stock = ?, image_url = ?, brand = ?, unit = ?,
         store_id = ?, branch_id = ?, valid_until = ?
     WHERE id = ?`
  ).run(
    String(title).trim(),
    String(description).trim(),
    numPrice,
    normalizedOldPrice,
    discountPercent,
    String(category),
    Number.isNaN(numStock) ? existing.stock : Math.max(0, Math.floor(numStock)),
    String(image_url).trim(),
    String(brand).trim(),
    String(unit).trim() || 'шт',
    String(store_id),
    String(branch_id),
    String(valid_until),
    productId
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  res.json({ product: updated });
});

app.delete('/api/products/:id', authenticate, requireRole('shop_admin', 'admin'), (req, res) => {
  const productId = Number(req.params.id);
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(productId);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Товар не знайдено' });
  }
  res.json({ deleted: true });
});

// Upload product image
app.post('/api/upload', authenticate, requireRole('shop_admin', 'admin'), upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Файл зображення не передано' });
  }
  res.status(201).json({ image_url: `/uploads/${req.file.filename}` });
});

// Favorites routes
app.get('/api/favorites', authenticate, (req, res) => {
  const rows = db
    .prepare(
      `SELECT p.* FROM products p
       INNER JOIN favorites f ON f.product_id = p.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`
    )
    .all(req.user.id);
  res.json({ favorites: rows, favoriteIds: rows.map((r) => r.id) });
});

app.post('/api/favorites/:productId', authenticate, (req, res) => {
  const productId = Number(req.params.productId);
  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Товар не знайдено' });
  }

  const existing = db
    .prepare('SELECT 1 FROM favorites WHERE user_id = ? AND product_id = ?')
    .get(req.user.id, productId);

  if (existing) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?').run(req.user.id, productId);
    return res.json({ favorited: false, productId });
  }

  db.prepare('INSERT INTO favorites (user_id, product_id) VALUES (?, ?)').run(req.user.id, productId);
  res.json({ favorited: true, productId });
});

// Orders routes
app.post('/api/orders', authenticate, (req, res) => {
  const { items, shipping_address } = req.body ?? {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Кошик порожній' });
  }

  const address = String(shipping_address ?? req.user.address ?? '').trim();
  if (address.length < 3) {
    return res.status(400).json({ error: 'Вкажіть адресу доставки або самовивозу' });
  }

  try {
    const order = db.transaction(() => {
      const normalizedItems = [];
      let totalPrice = 0;

      for (const entry of items) {
        const productId = Number(entry.productId);
        const quantity = Math.max(1, Math.floor(Number(entry.quantity) || 1));
        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);

        if (!product) {
          throw new Error(`Товар #${productId} не знайдено`);
        }
        if (product.stock < quantity) {
          throw new Error(`Недостатньо товару «${product.title}» на складі (доступно: ${product.stock})`);
        }

        db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(quantity, productId);
        totalPrice += product.price * quantity;
        normalizedItems.push({
          productId: product.id,
          title: product.title,
          price: product.price,
          oldPrice: product.old_price,
          quantity,
          image_url: product.image_url,
          storeId: product.store_id,
        });
      }

      const info = db
        .prepare(
          `INSERT INTO orders (user_id, items, total_price, status, shipping_address)
           VALUES (?, ?, ?, 'pending', ?)`
        )
        .run(req.user.id, JSON.stringify(normalizedItems), Number(totalPrice.toFixed(2)), address);

      const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
      return { ...created, items: JSON.parse(created.items) };
    })();

    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Помилка створення замовлення' });
  }
});

app.get('/api/orders/my', authenticate, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(req.user.id)
    .map((row) => ({
      ...row,
      items: JSON.parse(row.items),
    }));
  res.json({ orders: rows });
});

app.get('/api/orders', authenticate, requireRole('shop_admin', 'admin'), (_req, res) => {
  const rows = db
    .prepare(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC, o.id DESC`
    )
    .all()
    .map((row) => ({
      ...row,
      items: JSON.parse(row.items),
    }));
  res.json({ orders: rows });
});

app.patch('/api/orders/:id/status', authenticate, requireRole('shop_admin', 'admin'), (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body ?? {};
  if (!VALID_ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Некоректний статус замовлення' });
  }

  const info = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Замовлення не знайдено' });
  }

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.json({ order: { ...updated, items: JSON.parse(updated.items) } });
});

// Admin routes
app.get('/api/admin/users', authenticate, requireRole('admin'), (_req, res) => {
  const users = db
    .prepare('SELECT id, name, email, role, phone, address, created_at FROM users ORDER BY id ASC')
    .all();
  res.json({ users });
});

app.patch('/api/admin/users/:id/role', authenticate, requireRole('admin'), (req, res) => {
  const targetId = Number(req.params.id);
  const { role } = req.body ?? {};
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Некоректна роль користувача' });
  }
  if (targetId === req.user.id && role !== 'admin') {
    return res.status(400).json({ error: 'Не можна зняти роль головного адміна із самого себе' });
  }

  const info = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, targetId);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Користувача не знайдено' });
  }

  const updated = db
    .prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?')
    .get(targetId);
  res.json({ user: updated });
});

app.get('/api/admin/stats', authenticate, requireRole('admin'), (_req, res) => {
  const usersTotal = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  const productsTotal = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  const ordersTotal = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;
  const revenueRow = db
    .prepare("SELECT COALESCE(SUM(total_price), 0) AS total FROM orders WHERE status != 'cancelled'")
    .get();
  const lowStockCount = db.prepare('SELECT COUNT(*) AS count FROM products WHERE stock <= 5').get().count;
  const rolesBreakdown = db
    .prepare('SELECT role, COUNT(*) AS count FROM users GROUP BY role')
    .all();
  const ordersByStatus = db
    .prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
    .all();

  res.json({
    stats: {
      usersTotal,
      productsTotal,
      ordersTotal,
      totalRevenue: Number(revenueRow.total.toFixed(2)),
      lowStockCount,
      rolesBreakdown,
      ordersByStatus,
    },
  });
});

// Unmatched API routes return JSON 404 instead of SPA HTML
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API маршрут не знайдено' });
});

// Serve production frontend build if present (must be registered BEFORE SPA catch-all)
const distDir = path.resolve(__dirname, '..', 'dist');
const STATIC_ASSET_EXT_RE = /\.(js|mjs|cjs|css|map|svg|png|jpe?g|gif|webp|ico|woff2?|ttf|json)$/i;

if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  // Never serve index.html (text/html) for missing static files (.js, .css, images, etc.)
  app.use((req, res, next) => {
    if (req.path.startsWith('/assets') || STATIC_ASSET_EXT_RE.test(req.path)) {
      return res.status(404).type('text/plain').send('Static asset not found');
    }
    next();
  });

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  console.warn(`[Server] Папка збірки ${distDir} не знайдена. Запустіть npm run build.`);
}

// Error handler for multer / unexpected errors
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err?.message || 'Помилка сервера' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] Znyzhko API запущено на http://0.0.0.0:${PORT}`);
});
