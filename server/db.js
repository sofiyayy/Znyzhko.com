import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.DB_PATH || path.resolve(process.cwd(), 'server', 'znyzhko.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('admin', 'shop_admin', 'customer')),
      phone TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL,
      old_price REAL NOT NULL,
      discount_percent INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'other',
      stock INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL DEFAULT '',
      brand TEXT NOT NULL DEFAULT '',
      unit TEXT NOT NULL DEFAULT 'шт',
      store_id TEXT NOT NULL DEFAULT 'atb',
      branch_id TEXT NOT NULL DEFAULT 'atb-lviv-1',
      valid_until TEXT NOT NULL DEFAULT '2026-12-31',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      items TEXT NOT NULL,
      total_price REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
      shipping_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, product_id)
    );
  `);

  seedDatabase();
}

function seedDatabase() {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (userCount.count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone, address)
      VALUES (@name, @email, @password_hash, @role, @phone, @address)
    `);

    const seedUsers = [
      {
        name: 'Головний Адміністратор',
        email: 'admin@znyzhko.com',
        password_hash: bcrypt.hashSync('Admin123!', 10),
        role: 'admin',
        phone: '+380671110001',
        address: 'м. Львів, пл. Ринок, 1',
      },
      {
        name: 'Менеджер Магазину',
        email: 'shop@znyzhko.com',
        password_hash: bcrypt.hashSync('Shop123!', 10),
        role: 'shop_admin',
        phone: '+380671110002',
        address: 'м. Львів, вул. Городоцька, 120',
      },
      {
        name: 'Олена Коваленко',
        email: 'customer@znyzhko.com',
        password_hash: bcrypt.hashSync('Customer123!', 10),
        role: 'customer',
        phone: '+380671110003',
        address: 'м. Львів, просп. Свободи, 24',
      },
    ];

    const txUsers = db.transaction(() => {
      for (const user of seedUsers) {
        insertUser.run(user);
      }
    });
    txUsers();

    console.log('[Seed] Тестові акаунти:');
    console.log('  admin:      admin@znyzhko.com / Admin123!');
    console.log('  shop_admin: shop@znyzhko.com / Shop123!');
    console.log('  customer:   customer@znyzhko.com / Customer123!');
  }

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (productCount.count === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        title, description, price, old_price, discount_percent,
        category, stock, image_url, brand, unit, store_id, branch_id, valid_until
      ) VALUES (
        @title, @description, @price, @old_price, @discount_percent,
        @category, @stock, @image_url, @brand, @unit, @store_id, @branch_id, @valid_until
      )
    `);

    const seedProducts = [
      {
        title: 'Молоко пастеризоване 2,5%',
        description: 'Свіже пастеризоване коров’яче молоко 2,5% жирності у зручній пляшці. Ідеально для сніданків, кави та випічки.',
        price: 32.9,
        old_price: 46.9,
        discount_percent: 30,
        category: 'dairy',
        stock: 45,
        image_url: '/products/milk.svg',
        brand: 'Галичина',
        unit: '900 г',
        store_id: 'atb',
        branch_id: 'atb-lviv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Сир кисломолочний 5%',
        description: 'Ніжний розсипчастий кисломолочний сир із натурального молока. Багатий на білок та кальцій.',
        price: 51.9,
        old_price: 72.0,
        discount_percent: 28,
        category: 'dairy',
        stock: 28,
        image_url: '/products/cheese.svg',
        brand: 'Молокія',
        unit: '300 г',
        store_id: 'silpo',
        branch_id: 'silpo-lviv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Філе куряче охолоджене',
        description: 'Добірне охолоджене куряче філе без кістки та шкіри. Підходить для запікання, гриля та дієтичних страв.',
        price: 149.0,
        old_price: 194.0,
        discount_percent: 23,
        category: 'meat',
        stock: 19,
        image_url: '/products/meat.svg',
        brand: 'Наша Ряба',
        unit: '1 кг',
        store_id: 'silpo',
        branch_id: 'silpo-lviv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Яблука зелені «Гренні Сміт»',
        description: 'Хрусткі соковиті яблука з приємною кислинкою. Чудовий варіант для перекусу та десертів.',
        price: 29.5,
        old_price: 42.0,
        discount_percent: 30,
        category: 'produce',
        stock: 80,
        image_url: '/products/produce.svg',
        brand: 'Фермерський сад',
        unit: '1 кг',
        store_id: 'blyzenko',
        branch_id: 'blyzenko-lviv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Багет французький хрусткий',
        description: 'Свіжоспечений пшеничний багет із золотистою скоринкою та м’яким пористим м’якушем.',
        price: 18.9,
        old_price: 27.0,
        discount_percent: 30,
        category: 'bakery',
        stock: 34,
        image_url: '/products/bakery.svg',
        brand: 'Власна випічка',
        unit: '250 г',
        store_id: 'blyzenko',
        branch_id: 'blyzenko-lviv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Кава мелена арабіка 100%',
        description: 'Ароматна кава середнього обсмаження з нотками темного шоколаду та горіхів.',
        price: 119.0,
        old_price: 179.0,
        discount_percent: 34,
        category: 'drinks',
        stock: 22,
        image_url: '/products/coffee.svg',
        brand: 'Lavazza',
        unit: '250 г',
        store_id: 'atb',
        branch_id: 'atb-kyiv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Шоколад чорний 72% какао',
        description: 'Класичний екстрачорний шоколад із насиченим смаком натуральних какао-бобів.',
        price: 39.9,
        old_price: 59.9,
        discount_percent: 33,
        category: 'sweets',
        stock: 50,
        image_url: '/products/sweets.svg',
        brand: 'Millennium',
        unit: '100 г',
        store_id: 'avrora',
        branch_id: 'avrora-lviv-1',
        valid_until: '2026-12-31',
      },
      {
        title: 'Олія соняшникова рафінована',
        description: 'Високоякісна рафінована дезодорована олія першого віджиму для щоденного приготування страв.',
        price: 54.9,
        old_price: 78.0,
        discount_percent: 30,
        category: 'grocery',
        stock: 60,
        image_url: '/products/grocery.svg',
        brand: 'Олейна',
        unit: '850 мл',
        store_id: 'rukavychka',
        branch_id: 'rukavychka-lviv-1',
        valid_until: '2026-12-31',
      },
    ];

    const txProducts = db.transaction(() => {
      for (const product of seedProducts) {
        insertProduct.run(product);
      }
    });
    txProducts();
  }

  const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders').get();
  if (orderCount.count === 0) {
    const customer = db.prepare("SELECT id, address FROM users WHERE email = 'customer@znyzhko.com'").get();
    const firstProduct = db.prepare('SELECT * FROM products ORDER BY id ASC LIMIT 1').get();

    if (customer && firstProduct) {
      const sampleItems = [
        {
          productId: firstProduct.id,
          title: firstProduct.title,
          price: firstProduct.price,
          oldPrice: firstProduct.old_price,
          quantity: 2,
          image_url: firstProduct.image_url,
          storeId: firstProduct.store_id,
        },
      ];
      db.prepare(`
        INSERT INTO orders (user_id, items, total_price, status, shipping_address)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        customer.id,
        JSON.stringify(sampleItems),
        Number((firstProduct.price * 2).toFixed(2)),
        'processing',
        customer.address
      );
    }
  }
}
