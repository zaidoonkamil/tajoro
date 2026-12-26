import 'dotenv/config'
import crypto from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'

/**
 * Creates one complete demo shop at /r/demo — logo, colours, hours, delivery
 * zones, five categories of four products with photos, discounts, sizes,
 * colours, a sold-out item and reviews — to try the storefront on and to show
 * to prospective merchants.
 *
 *   npm run db:demo-store -- --phone=9647XXXXXXXXX
 *   npm run db:demo-store -- --phone=9647XXXXXXXXX --force
 *
 * --phone is the WhatsApp number its orders open a chat with. Without one the
 * shop can be browsed but not ordered from, as with any merchant.
 * --force deletes the demo shop, with its orders and reviews, and builds it
 * again. Only a merchant carrying both the demo slug and the demo email is ever
 * deleted; no other merchant is touched.
 *
 * The merchant password is generated and printed once. Photos are in db/demo/,
 * from Unsplash (free to use, https://unsplash.com/license).
 */
const SLUG = 'demo'
const EMAIL = 'demo@tajoro.napoltech.com'
const PHOTOS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../db/demo')

const argv = process.argv.slice(2)
const force = argv.includes('--force')
const phone = (argv.find((arg) => arg.startsWith('--phone=')) ?? '').slice('--phone='.length).replace(/[^\d+]/g, '')

const SHOE_SIZES = [{ name: 'المقاس', values: ['38', '39', '40', '41', '42', '43'] }]
const CLOTHES_SIZES = { name: 'المقاس', values: ['S', 'M', 'L', 'XL'] }

/** [Arabic name, English name, price, photo, extras] */
const CATEGORIES = [
  ['أحذية', 'Shoes', [
    ['سنيكرز باستيل', 'Pastel sneakers', 85000, 'shoes-1', { was: 110000, stock: 12, attributes: SHOE_SIZES, about: 'ألوان هادئة ونعل مريح يناسب المشي اليومي.' }],
    ['سنيكرز جلد أبيض', 'White leather sneakers', 72000, 'shoes-2', { stock: 20, attributes: SHOE_SIZES, about: 'جلد ناعم بلونين يناسب كل إطلالة.' }],
    ['حذاء شمواه أخضر', 'Green suede shoes', 95000, 'shoes-3', { stock: 6, attributes: SHOE_SIZES, about: 'حذاء كلاسيكي بلون غير متوقع.' }],
    ['كعب مزهّر', 'Floral heels', 64000, 'shoes-4', { stock: 0, attributes: SHOE_SIZES, about: 'كعب عالٍ بنقشة ورود للمناسبات.' }],
  ]],
  ['حقائب', 'Bags', [
    ['حقيبة يد حمراء', 'Red handbag', 120000, 'bags-1', { was: 160000, stock: 5, about: 'حقيبة جلدية بقفل معدني وحزام كتف.' }],
    ['حقيبة ظهر كحلية', 'Navy backpack', 55000, 'bags-2', { stock: 18, about: 'تتسع للابتوب ومستلزمات اليوم.' }],
    ['حقيبة خضراء بقفل ذهبي', 'Teal bag with gold clasp', 98000, 'bags-3', { stock: 7, about: 'جلد محبّب بمقبض علوي أنيق.' }],
    ['حقيبة وردية بسلسلة', 'Pink chain bag', 68000, 'bags-4', { stock: 9, about: 'حقيبة سهرة صغيرة بسلسلة معدنية.' }],
  ]],
  ['ملابس', 'Clothing', [
    ['فستان سهرة أحمر', 'Red evening dress', 135000, 'clothes-1', { stock: 4, attributes: [CLOTHES_SIZES], about: 'قصة طويلة وقماش خفيف يتحرك معك.' }],
    ['تيشيرت قطن', 'Cotton t-shirt', 18000, 'clothes-2', { stock: 40, attributes: [CLOTHES_SIZES, { name: 'اللون', values: ['أبيض', 'أسود', 'كحلي'], colors: { أبيض: '#ffffff', أسود: '#111111', كحلي: '#1e2a4a' } }], about: 'قطن ١٠٠٪ بقصة مريحة.' }],
    ['جاكيت جلد أسود', 'Black leather jacket', 175000, 'clothes-3', { was: 220000, stock: 3, attributes: [CLOTHES_SIZES], about: 'جاكيت بسحّاب معدني لا يبطل موضته.' }],
    ['جاكيت خفيف', 'Light bomber jacket', 89000, 'clothes-4', { stock: 11, attributes: [CLOTHES_SIZES], about: 'خفيف لأمسيات الربيع والخريف.' }],
  ]],
  ['ساعات', 'Watches', [
    ['ساعة كلاسيكية بسوار جلد', 'Classic leather watch', 92000, 'watches-1', { stock: 10, about: 'ميناء أبيض وإطار ذهبي وردي.' }],
    ['ساعة بيضاء بسيطة', 'Minimal white watch', 78000, 'watches-2', { was: 99000, stock: 8, about: 'تصميم نظيف بلا أرقام ولا زحمة.' }],
    ['ساعة ذكية', 'Smart watch', 145000, 'watches-3', { stock: 14, options: ['حجم الشاشة', [['41 ملم', 145000], ['45 ملم', 165000]]], about: 'إشعارات ونبض وتتبّع للرياضة.' }],
    ['ساعة ستيل سوداء', 'Black steel watch', 210000, 'watches-4', { stock: 2, about: 'سوار ستيل كامل وحضور قوي.' }],
  ]],
  ['نظارات', 'Eyewear', [
    ['نظارة شمسية دائرية', 'Round sunglasses', 35000, 'glasses-1', { stock: 25, about: 'إطار ذهبي رفيع وعدسات خضراء.' }],
    ['نظارة شمسية نسائية', "Women's sunglasses", 42000, 'glasses-2', { stock: 16, about: 'إطار وردي وعدسات متدرجة.' }],
    ['إطار طبي عصري', 'Modern optical frame', 38000, 'glasses-3', { stock: 13, about: 'إطار خفيف جاهز لعدساتك الطبية.' }],
    ['نظارة شفافة', 'Clear-frame sunglasses', 29000, 'glasses-4', { was: 40000, stock: 19, about: 'إطار شفاف وعدسات بنية للصيف.' }],
  ]],
]

const REVIEWS = [
  ['زبون تجريبي 1', 5, 'الطلب وصل بسرعة والتغليف مرتب.', 3],
  ['زبون تجريبي 2', 5, 'الحقيبة نفس الصورة بالضبط.', 9],
  ['زبون تجريبي 3', 4, 'خامة ممتازة، القياس أكبر بقليل.', 16],
]

const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

async function dataUrl(file, type) {
  return `data:${type};base64,${(await readFile(path.join(PHOTOS, file))).toString('base64')}`
}

async function createStore(conn) {
  const password = crypto.randomBytes(9).toString('base64url')
  const [merchant] = await conn.query('INSERT INTO merchants SET ?', [{
    business_name: 'نَسَق',
    slug: SLUG,
    business_type: 'clothes_fashion',
    owner_name: 'متجر تجريبي',
    email: EMAIL,
    password_hash: await bcrypt.hash(password, 10),
    phone: phone || null,
    address: 'بغداد، المنصور',
    description: 'أحذية وحقائب وإكسسوارات مختارة بعناية، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    status: 'active',
    storefront_theme: 'vitrine',
    accent_color: '#1f3bff',
    accent_shadow: '#1429c4',
    logo: await dataUrl('logo.png', 'image/png'),
    working_hours: JSON.stringify(DAYS.map((day) => ({ day, open: day === 'Friday' ? '16:00' : '10:00', close: '22:00', closed: false }))),
    service_methods: JSON.stringify({
      delivery: { enabled: true, zones: [{ name: 'بغداد', fee: 5000 }, { name: 'باقي المحافظات', fee: 8000 }] },
      dinein: { enabled: false },
      pickup: { enabled: true },
    }),
  }])
  const merchantId = merchant.insertId

  for (const [position, [name, english, products]] of CATEGORIES.entries()) {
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

  for (const [customer, rating, comment, daysAgo] of REVIEWS) {
    await conn.query(
      'INSERT INTO reviews (merchant_id, customer_name, rating, comment, created_at) VALUES (?, ?, ?, ?, NOW() - INTERVAL ? DAY)',
      [merchantId, customer, rating, comment, daysAgo],
    )
  }
  return password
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
    const [found] = await conn.query('SELECT id, slug, email FROM merchants WHERE slug = ? OR email = ?', [SLUG, EMAIL])
    const ours = found.length === 1 && found[0].slug === SLUG && found[0].email === EMAIL
    if (found.length && !ours) {
      throw new Error(`Another merchant already uses the link "/r/${SLUG}" or the email ${EMAIL}. Nothing was changed.`)
    }
    if (ours && !force) {
      console.log(`The demo store already exists at /r/${SLUG}. Re-run with --force to rebuild it from scratch.`)
      return
    }

    // All or nothing: a failure part-way leaves the previous demo store as it was.
    await conn.beginTransaction()
    if (ours) await conn.query('DELETE FROM merchants WHERE id = ?', [found[0].id])
    const password = await createStore(conn)
    await conn.commit()

    const site = (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '')
    console.log(`\nDemo store ready: ${site}/r/${SLUG}`)
    console.log('\n  --- Merchant sign-in: this password is shown once, copy it now ---')
    console.log(`      email:    ${EMAIL}`)
    console.log(`      password: ${password}`)
    if (!phone) console.log('\n  No --phone given, so orders are off. Re-run with --phone=9647XXXXXXXXX --force to enable them.')
  } catch (err) {
    await conn.rollback().catch(() => {})
    console.error('Demo store failed:', err.message)
    process.exitCode = 1
  } finally {
    await conn.end()
  }
}

main()
