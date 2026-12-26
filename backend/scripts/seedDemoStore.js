import 'dotenv/config'
import crypto from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import { DEMO_STORES } from '../db/demo/stores.js'

/**
 * Creates the demo shops described in db/demo/stores.js (fashion, electronics,
 * beauty, home, and one for each trade design) — logo, colours, hours, delivery
 * zones, products with photos,
 * discounts, options, a sold-out item and reviews — to try the storefront on
 * and to show to prospective merchants.
 *
 *   npm run db:demo-store -- --phone=9647XXXXXXXXX
 *   npm run db:demo-store -- --phone=9647XXXXXXXXX --force
 *
 * --phone is the WhatsApp number their orders open a chat with. Without one the
 * shops can be browsed but not ordered from, as with any merchant.
 * Demo shops that already exist are left alone. --force deletes them, with their
 * orders and reviews, and builds them again. Only a merchant carrying both a
 * demo slug and its demo email is ever deleted; no other merchant is touched.
 *
 * One password for the shops created in this run is generated and printed once.
 */
const PHOTOS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../db/demo')

const emailOf = (store) => `${store.slug}@tajoro.napoltech.com`

const argv = process.argv.slice(2)
const force = argv.includes('--force')
const phone = (argv.find((arg) => arg.startsWith('--phone=')) ?? '').slice('--phone='.length).replace(/[^\d+]/g, '')

const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

async function dataUrl(file, type) {
  return `data:${type};base64,${(await readFile(path.join(PHOTOS, file))).toString('base64')}`
}

async function createStore(conn, store, passwordHash) {
  const [merchant] = await conn.query('INSERT INTO merchants SET ?', [{
    business_name: store.name,
    slug: store.slug,
    business_type: store.type,
    owner_name: 'متجر تجريبي',
    email: emailOf(store),
    password_hash: passwordHash,
    phone: phone || null,
    address: store.address,
    description: store.description,
    status: 'active',
    storefront_theme: store.theme ?? 'vitrine',
    accent_color: store.accent[0],
    accent_shadow: store.accent[1],
    logo: await dataUrl(store.logo, 'image/png'),
    working_hours: JSON.stringify(DAYS.map((day) => ({ day, open: day === 'Friday' ? '16:00' : '10:00', close: '22:00', closed: false }))),
    service_methods: JSON.stringify({
      delivery: { enabled: true, zones: [{ name: 'بغداد', fee: 5000 }, { name: 'باقي المحافظات', fee: 8000 }] },
      dinein: { enabled: false },
      pickup: { enabled: true },
    }),
  }])
  const merchantId = merchant.insertId

  for (const [position, [name, english, products]] of store.categories.entries()) {
    const [category] = await conn.query('INSERT INTO categories SET ?', [
      { merchant_id: merchantId, name, name_i18n: JSON.stringify({ en: english }), position },
    ])
    for (const [order, [title, englishTitle, price, photo, extra]] of products.entries()) {
      const image = await dataUrl(`${photo}.jpg`, 'image/jpeg')
      await conn.query('INSERT INTO products SET ?', [{
        merchant_id: merchantId,
        category_id: category.insertId,
        name: title,
        name_i18n: JSON.stringify({ en: englishTitle }),
        description: extra.about,
        price,
        original_price: extra.was ?? null,
        stock: extra.stock,
        attributes: extra.attributes ? JSON.stringify(extra.attributes) : null,
        option_name: extra.options?.[0] ?? null,
        variants: extra.options ? JSON.stringify(extra.options[1].map(([value, cost]) => ({ value, price: cost }))) : null,
        images: JSON.stringify([image]),
        image,
        position: order,
      }])
    }
  }

  for (const [customer, rating, comment, daysAgo] of store.reviews) {
    await conn.query(
      'INSERT INTO reviews (merchant_id, customer_name, rating, comment, created_at) VALUES (?, ?, ?, ?, NOW() - INTERVAL ? DAY)',
      [merchantId, customer, rating, comment, daysAgo],
    )
  }
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'restaurant_saas',
    charset: 'utf8mb4',
  })
  try {
    // Check every shop before changing any.
    const todo = []
    for (const store of DEMO_STORES) {
      const email = emailOf(store)
      const [found] = await conn.query('SELECT id, slug, email FROM merchants WHERE slug = ? OR email = ?', [store.slug, email])
      const ours = found.length === 1 && found[0].slug === store.slug && found[0].email === email
      if (found.length && !ours) {
        throw new Error(`Another merchant already uses the link "/r/${store.slug}" or the email ${email}. Nothing was changed.`)
      }
      if (ours && !force) console.log(`/r/${store.slug} already exists, left as it is.`)
      else todo.push({ store, existingId: found[0]?.id })
    }
    if (!todo.length) {
      console.log('Nothing to create. Re-run with --force to rebuild the demo shops from scratch.')
      return
    }

    // All or nothing: a failure part-way leaves the previous demo shops as they were.
    const password = crypto.randomBytes(9).toString('base64url')
    const passwordHash = await bcrypt.hash(password, 10)
    await conn.beginTransaction()
    for (const { store, existingId } of todo) {
      if (existingId) await conn.query('DELETE FROM merchants WHERE id = ?', [existingId])
      await createStore(conn, store, passwordHash)
    }
    await conn.commit()

    const site = (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '')
    console.log('\nDemo shops ready:')
    for (const { store } of todo) console.log(`  ${site}/r/${store.slug}   sign-in: ${emailOf(store)}`)
    console.log('\n  --- One password for the shops above, shown once, copy it now ---')
    console.log(`      password: ${password}`)
    if (!phone) console.log('\n  No --phone given, so orders are off. Re-run with --phone=9647XXXXXXXXX --force to enable them.')
  } catch (err) {
    await conn.rollback().catch(() => {})
    console.error('Demo shops failed:', err.message)
    process.exitCode = 1
  } finally {
    await conn.end()
  }
}

main()
