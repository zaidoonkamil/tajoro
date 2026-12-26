/**
 * What scripts/seedDemoStore.js builds: one entry per demo shop. Photos sit
 * beside this file, from Unsplash (free to use, https://unsplash.com/license).
 *
 * categories: [Arabic name, English name, products]
 * products:   [Arabic name, English name, price, photo, extras]
 * reviews:    [customer, rating, comment, days ago]
 * theme:      the storefront design it wears; 'vitrine' when left out
 */
const SHOE_SIZES = [{ name: 'المقاس', values: ['38', '39', '40', '41', '42', '43'] }]
const CLOTHES_SIZES = { name: 'المقاس', values: ['S', 'M', 'L', 'XL'] }

const STORAGE = (small, large) => ['السعة', [['128GB', small], ['256GB', large]]]
const VOLUME = (small, large) => ['الحجم', [['50 مل', small], ['100 مل', large]]]

/** Makeup shades: the colours show on the product as well as in its choices. */
const SHADES = (colors) => [{ name: 'الدرجة', values: Object.keys(colors), colors }]

export const DEMO_STORES = [
  {
    slug: 'demo',
    name: 'نَسَق',
    type: 'clothes_fashion',
    logo: 'logo.png',
    accent: ['#1f3bff', '#1429c4'],
    address: 'بغداد، المنصور',
    description: 'أحذية وحقائب وإكسسوارات مختارة بعناية، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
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
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الطلب وصل بسرعة والتغليف مرتب.', 3],
      ['زبون تجريبي 2', 5, 'الحقيبة نفس الصورة بالضبط.', 9],
      ['زبون تجريبي 3', 4, 'خامة ممتازة، القياس أكبر بقليل.', 16],
    ],
  },
  {
    slug: 'demo-tech',
    name: 'رقمي',
    type: 'electronics',
    logo: 'tech-logo.png',
    accent: ['#6a2bff', '#4a12c9'],
    address: 'بغداد، شارع الصناعة',
    description: 'هواتف ولابتوبات وألعاب وملحقات، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['هواتف', 'Phones', [
        ['هاتف بنفسجي بثلاث كاميرات', 'Violet triple-camera phone', 890000, 'tech-1', { was: 1050000, stock: 6, options: STORAGE(890000, 990000), about: 'شاشة كبيرة وظهر لامع يتغير لونه مع الضوء.' }],
        ['هاتف رمادي احترافي', 'Graphite pro phone', 1150000, 'tech-2', { stock: 4, options: STORAGE(1150000, 1290000), about: 'هيكل معدني وثلاث عدسات للتصوير الليلي.' }],
        ['هاتف أسود بشاشة كاملة', 'Black full-screen phone', 420000, 'tech-3', { stock: 15, options: STORAGE(420000, 480000), about: 'بطارية تدوم يوم كامل وسعر مناسب.' }],
        ['هاتف أبيض صغير', 'Compact white phone', 560000, 'tech-4', { stock: 0, about: 'حجم مريح بيد واحدة.' }],
      ]],
      ['سماعات وصوت', 'Audio', [
        ['سماعة رأس لاسلكية سوداء', 'Black wireless headphones', 95000, 'tech-5', { was: 130000, stock: 18, about: 'عزل للضوضاء ووسائد أذن ناعمة.' }],
        ['سماعات أذن لاسلكية', 'Wireless earbuds', 65000, 'tech-6', { stock: 30, attributes: [{ name: 'اللون', values: ['أبيض', 'أسود'], colors: { أبيض: '#ffffff', أسود: '#111111' } }], about: 'علبة شحن صغيرة وصوت واضح بالمكالمات.' }],
        ['سماعة رأس جلد بني', 'Brown leather headphones', 140000, 'tech-7', { stock: 5, about: 'طوق جلد ومعدن مصقول بتصميم كلاسيكي.' }],
        ['سماعة رأس سلكية', 'Wired headphones', 28000, 'tech-8', { stock: 22, about: 'خفيفة ومناسبة للدراسة والعمل.' }],
        ['مكبر صوت محمول', 'Portable speaker', 85000, 'tech-9', { stock: 12, about: 'مقاوم للماء وصوت قوي للطلعات.' }],
        ['مكبر صوت مكتبي', 'Bookshelf speaker', 160000, 'tech-10', { stock: 7, about: 'صوت نقي وعميق للغرفة أو المكتب.' }],
      ]],
      ['لابتوبات', 'Laptops', [
        ['لابتوب نحيف بشاشة حادة', 'Slim sharp-display laptop', 1350000, 'tech-11', { was: 1550000, stock: 5, about: 'إطار رفيع وشاشة بألوان دقيقة للتصميم.' }],
        ['لابتوب معدني خفيف', 'Light aluminium laptop', 1480000, 'tech-12', { stock: 3, about: 'هيكل ألمنيوم ولوحة لمس واسعة.' }],
        ['لابتوب للمصممين', "Designer's laptop", 1890000, 'tech-13', { stock: 2, about: 'أداء عالٍ للمونتاج والتصميم.' }],
        ['لابتوب للدراسة', 'Study laptop', 690000, 'tech-14', { stock: 9, about: 'خفيف وعملي للجامعة والعمل اليومي.' }],
      ]],
      ['ألعاب', 'Gaming', [
        ['جهاز ألعاب مع يد تحكم', 'Console with controller', 780000, 'tech-15', { stock: 4, about: 'تحميل سريع ورسوم عالية الدقة.' }],
        ['يد تحكم لاسلكية', 'Wireless controller', 75000, 'tech-16', { was: 95000, stock: 20, about: 'قبضة مريحة وبطارية طويلة.' }],
        ['يد تحكم سوداء', 'Black controller', 68000, 'tech-17', { stock: 16, about: 'أزرار دقيقة واهتزاز محسوس.' }],
      ]],
      ['كاميرات', 'Cameras', [
        ['كاميرا رقمية بعدسة', 'Digital camera with lens', 650000, 'tech-18', { stock: 6, about: 'مثالية للمبتدئين بالتصوير.' }],
        ['كاميرا فورية', 'Instant camera', 185000, 'tech-19', { was: 230000, stock: 8, about: 'تطبع الصورة بلحظتها.' }],
        ['طقم كاميرا وعدستين', 'Camera and two-lens kit', 980000, 'tech-20', { stock: 2, about: 'طقم كامل للتصوير الاحترافي.' }],
      ]],
      ['ملحقات', 'Accessories', [
        ['كيبورد ميكانيكي', 'Mechanical keyboard', 98000, 'tech-21', { stock: 11, about: 'أزرار ميكانيكية وحجم مدمج.' }],
        ['كيبورد لاسلكي أبيض', 'White wireless keyboard', 72000, 'tech-22', { stock: 14, about: 'نحيف وهادئ بالكتابة.' }],
        ['ماوس لاسلكي', 'Wireless mouse', 22000, 'tech-23', { stock: 35, about: 'شكل مريح لليد وبطارية طويلة.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'السماعة صوتها ممتاز والتوصيل سريع.', 2],
      ['زبون تجريبي 2', 5, 'وصل الجهاز مغلف ومثل الوصف.', 7],
      ['زبون تجريبي 3', 4, 'الكيبورد حلو، صوته عالي شوية.', 14],
    ],
  },
  {
    slug: 'demo-beauty',
    name: 'وَرد',
    type: 'عطور وعناية',
    logo: 'beauty-logo.png',
    accent: ['#c91f63', '#97124a'],
    address: 'أربيل، شارع 60',
    description: 'عطور ومكياج وعناية بالبشرة والشعر، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['عطور نسائية', "Women's perfume", [
        ['عطر زهري كلاسيكي', 'Classic floral perfume', 145000, 'beauty-1', { was: 180000, stock: 8, options: VOLUME(145000, 210000), about: 'زهور بيضاء برائحة تدوم طوال اليوم.' }],
        ['عطر الورد', 'Rose perfume', 130000, 'beauty-2', { stock: 10, options: VOLUME(130000, 190000), about: 'ورد ناعم مع لمسة حمضية منعشة.' }],
        ['عطر ليلي أسود', 'Black evening perfume', 155000, 'beauty-3', { stock: 5, about: 'رائحة دافئة للسهرات.' }],
        ['عطر فواكه وزهور', 'Fruity floral perfume', 98000, 'beauty-4', { stock: 12, about: 'خفيف ومرح للنهار.' }],
      ]],
      ['عطور رجالية', "Men's perfume", [
        ['عطر أزرق منعش', 'Fresh blue cologne', 150000, 'beauty-5', { stock: 9, options: VOLUME(150000, 215000), about: 'حمضيات وأخشاب تناسب كل يوم.' }],
        ['عطر النعناع والفانيلا', 'Mint and vanilla cologne', 135000, 'beauty-6', { was: 165000, stock: 7, about: 'بداية باردة ونهاية دافئة.' }],
        ['عطر بحري', 'Marine cologne', 120000, 'beauty-7', { stock: 0, about: 'نسمة بحر نظيفة وهادئة.' }],
        ['عطر العنبر', 'Amber perfume', 175000, 'beauty-8', { stock: 4, about: 'عنبر وتوابل بطابع شرقي.' }],
      ]],
      ['مكياج', 'Makeup', [
        ['أحمر شفاه وملمّع', 'Lipstick and gloss duo', 32000, 'beauty-9', { stock: 25, about: 'لون قوي وثبات طويل.' }],
        ['طقم مكياج مع فرش', 'Makeup set with brushes', 85000, 'beauty-10', { was: 115000, stock: 6, about: 'كل ما تحتاجينه لإطلالة كاملة.' }],
        ['باليت ظلال وبودرة', 'Eyeshadow and powder palette', 58000, 'beauty-11', { stock: 13, about: 'ألوان ترابية تناسب كل البشرات.' }],
        ['طقم شفاه وكونسيلر', 'Lip and concealer set', 47000, 'beauty-12', { stock: 11, about: 'درجات طبيعية للاستخدام اليومي.' }],
      ]],
      ['عناية بالبشرة', 'Skincare', [
        ['لوشن مرطب للجسم', 'Hydrating body lotion', 26000, 'beauty-13', { stock: 28, about: 'ترطيب خفيف بلا ملمس دهني.' }],
        ['سيروم الوجه', 'Face serum', 45000, 'beauty-14', { was: 60000, stock: 17, about: 'قطرات قليلة لبشرة أكثر إشراقاً.' }],
        ['غسول الوجه اليومي', 'Daily face cleanser', 24000, 'beauty-15', { stock: 20, about: 'ينظف بلطف ويناسب البشرة الحساسة.' }],
        ['مجموعة العناية الكاملة', 'Complete skincare set', 125000, 'beauty-16', { stock: 5, about: 'غسول وماسك ومرطب بمجموعة واحدة.' }],
      ]],
      ['شعر وجسم', 'Hair and body', [
        ['ماسك ترميم الشعر', 'Restoring hair mask', 38000, 'beauty-17', { stock: 14, about: 'للشعر الجاف والمتعب.' }],
        ['زيت جوز الهند للجسم', 'Coconut body oil', 22000, 'beauty-18', { stock: 19, about: 'نعومة ورائحة صيفية.' }],
        ['طقم الاستحمام', 'Shower set', 35000, 'beauty-19', { stock: 16, about: 'غسول وكريم للاستخدام اليومي.' }],
        ['مجموعة الزيوت الطبيعية', 'Natural oils set', 54000, 'beauty-20', { was: 70000, stock: 8, about: 'زيت وبلسم وكريم بمكونات نباتية.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'العطر ثابت والتغليف يصلح هدية.', 1],
      ['زبون تجريبي 2', 4, 'السيروم زين، ياريت حجم أكبر.', 8],
      ['زبون تجريبي 3', 5, 'تعامل راقي وتوصيل سريع.', 20],
    ],
  },
  {
    slug: 'demo-home',
    name: 'رُكن',
    type: 'أثاث وديكور',
    logo: 'home-logo.png',
    accent: ['#0b6b57', '#074c3e'],
    address: 'البصرة، العشار',
    description: 'أثاث وإضاءة ولمسات تكمّل البيت، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['كنب وطاولات', 'Sofas and tables', [
        ['كنبة مخمل خضراء', 'Green velvet sofa', 750000, 'home-1', { was: 920000, stock: 3, about: 'ثلاثة مقاعد بأرجل خشبية.' }],
        ['كنبة جلد بيج', 'Beige leather sofa', 890000, 'home-2', { stock: 2, about: 'جلسة عميقة ومريحة للعائلة.' }],
        ['كنبة رمادية كابتونيه', 'Grey tufted sofa', 640000, 'home-3', { stock: 4, about: 'ظهر مبطن بأزرار بطابع كلاسيكي.' }],
        ['طاولة جانبية خشب', 'Wooden side table', 145000, 'home-4', { stock: 7, about: 'رفّان للكتب والأغراض الصغيرة.' }],
      ]],
      ['كراسي', 'Chairs', [
        ['كرسي أصفر مريح', 'Yellow armchair', 285000, 'home-5', { was: 340000, stock: 5, about: 'لون يعطي حياة لأي زاوية.' }],
        ['كرسي طعام رمادي', 'Grey dining chair', 125000, 'home-6', { stock: 12, about: 'قماش سميك وأرجل خشب طبيعي.' }],
        ['كرسي أسود عصري', 'Modern black chair', 78000, 'home-7', { stock: 20, about: 'خفيف وسهل التنظيف.' }],
        ['كرسي أبيض كلاسيكي', 'Classic white chair', 195000, 'home-8', { stock: 0, about: 'تنجيد كابتونيه وأرجل مخروطة.' }],
      ]],
      ['إضاءة', 'Lighting', [
        ['معلّقة بيضاء', 'White pendant light', 55000, 'home-9', { stock: 14, about: 'إضاءة مباشرة فوق طاولة الطعام.' }],
        ['طقم معلّقات نحاسية', 'Copper pendant set', 210000, 'home-10', { was: 260000, stock: 4, about: 'خمس قطع بأحجام مختلفة.' }],
        ['مصباح أرضي رمادي', 'Grey floor lamp', 88000, 'home-11', { stock: 9, about: 'رأس متحرك للقراءة.' }],
        ['معلّقة مطبخ', 'Kitchen pendant', 62000, 'home-12', { stock: 11, about: 'تصميم صناعي بسيط.' }],
      ]],
      ['نباتات وديكور', 'Plants and decor', [
        ['نبتة صبار بأصيص نعناعي', 'Succulent in a mint pot', 18000, 'home-13', { stock: 26, about: 'تحتاج سقي مرة كل أسبوعين.' }],
        ['صبار صغير', 'Small cactus', 12000, 'home-14', { stock: 30, about: 'يناسب المكتب والشباك.' }],
        ['مزهريات سيراميك', 'Ceramic vases', 48000, 'home-15', { stock: 8, about: 'طقم ثلاث قطع بلون حجري.' }],
        ['ساعة حائط خشب', 'Wooden wall clock', 42000, 'home-16', { was: 55000, stock: 10, about: 'حركة هادئة بلا صوت.' }],
      ]],
      ['لمسات البيت', 'Home touches', [
        ['كوب سيراميك يدوي', 'Handmade ceramic cup', 16000, 'home-17', { stock: 24, about: 'كل قطعة تختلف قليلاً عن الثانية.' }],
        ['كوب أبيض', 'White mug', 9000, 'home-18', { stock: 40, about: 'بسيط ويتحمل غسالة الصحون.' }],
        ['شمعة معطرة', 'Scented candle', 21000, 'home-19', { stock: 18, about: 'رائحة خشب دافئة لأمسيات الشتاء.' }],
        ['وسادة نوم', 'Sleeping pillow', 27000, 'home-20', { was: 35000, stock: 22, about: 'حشوة ناعمة تحافظ على شكلها.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الكرسي لونه أحلى من الصورة.', 4],
      ['زبون تجريبي 2', 5, 'المعلّقات غيّرت شكل الصالة.', 11],
      ['زبون تجريبي 3', 4, 'الكنبة مريحة، التوصيل تأخر يوم.', 19],
    ],
  },
  {
    slug: 'demo-makeup',
    name: 'هُدُب',
    type: 'كوزمتك',
    theme: 'beauty',
    logo: 'makeup-logo.png',
    accent: ['#c22245', '#8d1230'],
    address: 'بغداد، الكرادة',
    description: 'مكياج وعناية بدرجات تناسب كل بشرة، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['شفاه', 'Lips', [
        ['أحمر شفاه فوشيا', 'Fuchsia lipstick', 28000, 'makeup-1', { was: 38000, stock: 22, attributes: SHADES({ فوشيا: '#d6177e', توتي: '#8e1f4f', أحمر: '#c4152c', مرجاني: '#ef5a4c' }), about: 'لون صريح من أول مسحة وثبات يكمل السهرة.' }],
        ['أحمر شفاه نود', 'Nude lipstick', 26000, 'makeup-2', { stock: 30, attributes: SHADES({ 'نود وردي': '#cf8b80', 'نود دافئ': '#b9755f', خوخي: '#e0a08a' }), about: 'درجات هادئة لكل يوم بملمس كريمي.' }],
        ['مجموعة روج مرطّب', 'Moisturising lip trio', 42000, 'makeup-3', { stock: 14, attributes: SHADES({ مرجاني: '#e8564f', برتقالي: '#f26a3d', وردي: '#cf5f86' }), about: 'ثلاث درجات مشرقة ترطب الشفايف.' }],
      ]],
      ['عيون', 'Eyes', [
        ['باليت ظلال ترابية', 'Earthy eyeshadow palette', 48000, 'makeup-4', { was: 65000, stock: 11, about: 'مطفي ولامع بعلبة وحدة مع مرآة.' }],
        ['آيلاينر سائل أسود', 'Black liquid eyeliner', 18000, 'makeup-5', { stock: 35, about: 'راس رفيع يرسم خط واحد بلا تقطيع.' }],
        ['طقم أقلام وماسكارا', 'Pencil and mascara set', 36000, 'makeup-6', { stock: 16, about: 'للعيون والحواجب، يثبت ضد الماي.' }],
        ['طقم العيون الكامل', 'Complete eye kit', 95000, 'makeup-7', { stock: 6, about: 'ظلال وماسكارا وأقلام وفرش بمجموعة وحدة.' }],
      ]],
      ['بشرة', 'Face', [
        ['كريم أساس سائل', 'Liquid foundation', 55000, 'makeup-8', { stock: 18, attributes: SHADES({ عاجي: '#f0d3b8', بيج: '#dfb591', رملي: '#cd9c74', عسلي: '#b57f56', قمحي: '#99663f', كراميل: '#7d4f2f' }), about: 'تغطية متوسطة وملمس خفيف يناسب الجو الحار.' }],
        ['بودرة سائبة', 'Loose setting powder', 32000, 'makeup-9', { was: 40000, stock: 20, about: 'تثبت المكياج وتقلل اللمعة.' }],
        ['بلاشر بودرة', 'Powder blusher', 29000, 'makeup-10', { stock: 17, attributes: SHADES({ خوخي: '#ef9f85', وردي: '#e58398', مرجاني: '#ec7a63' }), about: 'لون طبيعي ينبني طبقة على طبقة.' }],
        ['هايلايتر ذهبي وردي', 'Rose gold highlighter', 34000, 'makeup-11', { stock: 0, about: 'لمعة ناعمة على الخدود.' }],
      ]],
      ['أظافر وفرش', 'Nails and brushes', [
        ['طلاء أظافر', 'Nail polish', 12000, 'makeup-12', { stock: 60, attributes: SHADES({ أخضر: '#8cc152', أصفر: '#f2bc1b', برتقالي: '#ee8434', أحمر: '#e23c33', ليلكي: '#a9a3cf' }), about: 'ألوان صيفية وجفاف سريع.' }],
        ['أظافر لاصقة لامعة', 'Shimmer press-on nails', 15000, 'makeup-13', { stock: 25, about: 'تتركب بدقايق وترجع تستعمليها.' }],
        ['طقم فرش ناعم', 'Soft brush set', 58000, 'makeup-14', { was: 78000, stock: 9, about: 'فرش للوجه والعيون بشعيرات ناعمة.' }],
        ['فرش مكياج احترافية', 'Professional makeup brushes', 72000, 'makeup-15', { stock: 7, about: 'لخبيرات التجميل، مع حافظة.' }],
      ]],
      ['عناية', 'Skincare', [
        ['روتين البشرة اليومي', 'Daily skin routine', 88000, 'makeup-16', { stock: 10, about: 'سيروم ومرطب وغسول بخطوات بسيطة.' }],
        ['مجموعة العناية الليلية', 'Night care set', 110000, 'makeup-17', { was: 135000, stock: 5, about: 'أربع قطع تشتغل وانتِ نايمة.' }],
        ['مجموعة الترطيب', 'Hydration set', 76000, 'makeup-18', { stock: 12, about: 'مرطب وواقي شمس وبلسم شفايف.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'اللون نفس الصورة بالضبط.', 2],
      ['زبون تجريبي 2', 5, 'كريم الأساس خفيف والدرجة ضبطت.', 7],
      ['زبون تجريبي 3', 4, 'الفرش ناعمة، التغليف ممتاز.', 15],
    ],
  },
  {
    slug: 'demo-perfume',
    name: 'عَبَق',
    type: 'عطور',
    theme: 'perfume',
    logo: 'perfume-logo.png',
    accent: ['#a3541c', '#6f3510'],
    address: 'بغداد، الجادرية',
    description: 'عطور نسائية ورجالية وشرقية بثبات طويل، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['نسائي', 'Women\'s', [
        ['عطر زهري كلاسيكي', 'Classic floral perfume', 145000, 'beauty-1', { was: 180000, stock: 8, options: VOLUME(145000, 210000), about: 'زهور بيضاء برائحة تدوم طوال اليوم.' }],
        ['عطر الورد', 'Rose perfume', 130000, 'beauty-2', { stock: 10, options: VOLUME(130000, 188000), about: 'ورد ناعم مع لمسة حمضية منعشة.' }],
        ['عطر فواكه وزهور', 'Fruity floral perfume', 98000, 'beauty-4', { stock: 12, about: 'خفيف ومرح للنهار.' }],
        ['عطر ليلي أسود', 'Black evening perfume', 155000, 'beauty-3', { stock: 5, about: 'رائحة دافئة للسهرات.' }],
      ]],
      ['رجالي', 'Men\'s', [
        ['عطر أزرق منعش', 'Fresh blue cologne', 150000, 'beauty-5', { stock: 9, options: VOLUME(150000, 218000), about: 'حمضيات وأخشاب تناسب كل يوم.' }],
        ['عطر النعناع والفانيلا', 'Mint and vanilla cologne', 135000, 'beauty-6', { was: 165000, stock: 7, about: 'بداية باردة ونهاية دافئة.' }],
        ['عطر بحري', 'Marine cologne', 120000, 'beauty-7', { stock: 0, about: 'نسمة بحر نظيفة وهادئة.' }],
        ['عطر شفاف للمكتب', 'Clear office cologne', 88000, 'perfume-1', { stock: 15, about: 'نظيف وهادئ ويناسب الدوام.' }],
      ]],
      ['شرقي ومسائي', 'Oriental and evening', [
        ['عطر العنبر', 'Amber perfume', 175000, 'beauty-8', { stock: 4, about: 'عنبر وتوابل بطابع شرقي.' }],
        ['عطر القهوة والفانيلا', 'Coffee and vanilla perfume', 142000, 'perfume-2', { was: 170000, stock: 9, about: 'حلاوة خفيفة وقهوة محمصة للسهرة.' }],
        ['زيت عطري مركز', 'Concentrated perfume oil', 65000, 'perfume-3', { stock: 20, about: 'قطرة وحدة تكفي ليوم كامل.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'ثباته يومين على الملابس.', 2],
      ['زبون تجريبي 2', 5, 'التغليف يصلح هدية.', 6],
      ['زبون تجريبي 3', 4, 'الريحة نفس الوصف.', 13],
    ],
  },
  {
    slug: 'demo-women',
    name: 'لَمى',
    type: 'ملابس نسائية',
    theme: 'women',
    logo: 'women-logo.png',
    accent: ['#9c2f5f', '#6d1c40'],
    address: 'بغداد، المنصور',
    description: 'فساتين وبلوزات وحقائب مختارة لكل مناسبة، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['فساتين', 'Dresses', [
        ['فستان أحمر منقّط', 'Red patterned dress', 89000, 'women-1', { was: 115000, stock: 9, attributes: [CLOTHES_SIZES], about: 'قصة واسعة وحزام على الخصر.' }],
        ['فستان مورّد', 'Floral wrap dress', 78000, 'women-2', { stock: 12, attributes: [CLOTHES_SIZES], about: 'قماش خفيف ونقشة ورد هادئة.' }],
        ['فستان سهرة أحمر', 'Red evening gown', 185000, 'women-3', { stock: 4, attributes: [CLOTHES_SIZES], about: 'قصة طويلة للأعراس والمناسبات.' }],
        ['فستان خمري', 'Burgundy dress', 82000, 'women-4', { stock: 10, attributes: [CLOTHES_SIZES], about: 'أكمام ثلاثة أرباع وقصة مريحة.' }],
        ['جلابية برتقالية مطرزة', 'Orange embroidered kaftan', 96000, 'women-5', { stock: 7, attributes: [CLOTHES_SIZES], about: 'تطريز ملون وقماش بارد.' }],
      ]],
      ['بلوزات وتنانير', 'Tops and skirts', [
        ['بونشو صوف', 'Knitted poncho', 55000, 'women-6', { stock: 11, about: 'حياكة ناعمة لأمسيات الشتاء.' }],
        ['طقم قميص مخطط وتنورة', 'Striped shirt and skirt', 74000, 'women-7', { stock: 8, attributes: [CLOTHES_SIZES], about: 'إطلالة مرتبة للدوام.' }],
        ['كنزة وتنورة سوداء', 'Black knit and skirt', 79000, 'women-8', { was: 98000, stock: 6, attributes: [CLOTHES_SIZES], about: 'أسود كامل يناسب كل مكان.' }],
        ['بنطرون وردي مريح', 'Relaxed pink trousers', 42000, 'women-9', { stock: 18, attributes: [CLOTHES_SIZES], about: 'خصر مطاطي وقماش ينسدل.' }],
      ]],
      ['حقائب وأحذية', 'Bags and shoes', [
        ['حقيبة يد حمراء', 'Red handbag', 120000, 'bags-1', { was: 160000, stock: 5, about: 'حقيبة جلدية بقفل معدني وحزام كتف.' }],
        ['حقيبة وردية بسلسلة', 'Pink chain bag', 68000, 'bags-4', { stock: 9, about: 'حقيبة سهرة صغيرة بسلسلة معدنية.' }],
        ['كعب مزهّر', 'Floral heels', 64000, 'shoes-4', { stock: 0, attributes: SHOE_SIZES, about: 'كعب عالٍ بنقشة ورود للمناسبات.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الفستان أحلى من الصورة.', 1],
      ['زبون تجريبي 2', 5, 'القياس مضبوط والقماش مريح.', 5],
      ['زبون تجريبي 3', 4, 'التوصيل يومين، والحقيبة تجنن.', 12],
    ],
  },
  {
    slug: 'demo-men',
    name: 'رَزين',
    type: 'ملابس رجالية',
    theme: 'men',
    logo: 'men-logo.png',
    accent: ['#2f5d7c', '#1c3c53'],
    address: 'بغداد، الكرادة',
    description: 'بدلات وقمصان وأحذية للرجل المرتب، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['رسمي', 'Formal', [
        ['بدلة كحلية ثلاث قطع', 'Three-piece navy suit', 285000, 'men-1', { was: 340000, stock: 5, attributes: [CLOTHES_SIZES], about: 'جاكيت وصديري وبنطرون بقصة ضيقة.' }],
        ['قميص أبيض رسمي', 'White dress shirt', 42000, 'men-2', { stock: 20, attributes: [CLOTHES_SIZES], about: 'ياقة ثابتة وقطن ما يتجعد.' }],
        ['قمصان قطن مطوية', 'Folded cotton shirts', 38000, 'men-3', { stock: 24, attributes: [CLOTHES_SIZES, { name: 'اللون', values: ['كحلي', 'بيج', 'خمري'], colors: { 'كحلي': '#2b3140', 'بيج': '#d8cfc0', 'خمري': '#5b1f33' } }], about: 'ثلاث درجات تناسب الدوام.' }],
        ['ربطة عنق منقوشة', 'Patterned tie', 22000, 'men-4', { stock: 16, about: 'نقشة كلاسيكية بلمسة لامعة.' }],
      ]],
      ['كاجوال', 'Casual', [
        ['جينز أزرق', 'Blue jeans', 48000, 'men-5', { was: 62000, stock: 14, attributes: [CLOTHES_SIZES], about: 'قماش ثقيل يتحمل وقصة مستقيمة.' }],
        ['تيشيرت أسود', 'Black t-shirt', 18000, 'men-6', { stock: 40, attributes: [CLOTHES_SIZES], about: 'قطن سميك وقصة مريحة.' }],
        ['هودي رمادي', 'Grey hoodie', 45000, 'men-7', { stock: 13, attributes: [CLOTHES_SIZES], about: 'بطانة دافية وجيب أمامي.' }],
        ['جاكيت جلد أسود', 'Black leather jacket', 175000, 'clothes-3', { was: 220000, stock: 3, attributes: [CLOTHES_SIZES], about: 'جاكيت بسحّاب معدني لا يبطل موضته.' }],
      ]],
      ['أحذية وساعات', 'Shoes and watches', [
        ['حذاء جلد بني', 'Brown leather shoes', 98000, 'men-8', { stock: 8, attributes: SHOE_SIZES, about: 'جلد طبيعي ونعل مخيّط.' }],
        ['ساعة بسوار معدني', 'Steel bracelet watch', 165000, 'men-9', { was: 195000, stock: 6, about: 'ميناء أزرق وعقارب مضيئة.' }],
        ['ساعة بحزام جلد', 'Leather strap watch', 120000, 'men-10', { stock: 7, about: 'تصميم كلاسيكي بعدادات صغيرة.' }],
        ['حزام جلد', 'Leather belt', 28000, 'men-11', { stock: 19, about: 'إبزيم معدني وجلد متين.' }],
        ['محفظة جلد', 'Leather wallet', 25000, 'men-12', { stock: 22, about: 'نحيفة وتكفي لكل البطاقات.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'البدلة قالب مضبوط.', 3],
      ['زبون تجريبي 2', 4, 'القميص خامته زينة.', 9],
      ['زبون تجريبي 3', 5, 'الساعة وصلت بعلبة مرتبة.', 17],
    ],
  },
  {
    slug: 'demo-mobile',
    name: 'نَبضة',
    type: 'موبايلات وملحقات',
    theme: 'mobile',
    logo: 'mobile-logo.png',
    accent: ['#1d6cf2', '#0f479f'],
    address: 'بغداد، الكرادة داخل',
    description: 'موبايلات وسماعات وملحقات أصلية بضمان، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['موبايلات', 'Phones', [
        ['هاتف بنفسجي بثلاث كاميرات', 'Violet triple-camera phone', 890000, 'tech-1', { was: 1050000, stock: 6, options: STORAGE(890000, 990000), about: 'شاشة كبيرة وتصوير ليلي واضح.' }],
        ['هاتف رمادي احترافي', 'Graphite pro phone', 1150000, 'tech-2', { stock: 4, options: STORAGE(1150000, 1290000), about: 'هيكل معدني وثلاث عدسات.' }],
        ['هاتف أسود بشاشة كاملة', 'Black full-screen phone', 420000, 'tech-3', { stock: 15, options: STORAGE(420000, 480000), about: 'بطارية تدوم يوم كامل وسعر مناسب.' }],
        ['هاتف أبيض صغير', 'Compact white phone', 560000, 'tech-4', { stock: 0, about: 'حجم مريح بيد وحدة.' }],
      ]],
      ['سماعات', 'Audio', [
        ['سماعات أذن لاسلكية', 'Wireless earbuds', 65000, 'tech-6', { was: 85000, stock: 30, attributes: [{ name: 'اللون', values: ['أبيض', 'أسود'], colors: { 'أبيض': '#ffffff', 'أسود': '#111111' } }], about: 'علبة شحن صغيرة وصوت نقي.' }],
        ['سماعة رأس لاسلكية سوداء', 'Black wireless headphones', 95000, 'tech-5', { was: 130000, stock: 18, about: 'عزل للضوضاء ووسائد أذن ناعمة.' }],
        ['سماعة رأس جلد بني', 'Brown leather headphones', 140000, 'tech-7', { stock: 5, about: 'طوق جلد ومعدن مصقول.' }],
        ['مكبر صوت محمول', 'Portable speaker', 85000, 'tech-9', { stock: 12, about: 'مقاوم للماء وصوت قوي للطلعات.' }],
      ]],
      ['ملحقات', 'Accessories', [
        ['ماوس لاسلكي', 'Wireless mouse', 22000, 'tech-23', { stock: 35, about: 'شكل مريح لليد وبطارية طويلة.' }],
        ['كيبورد لاسلكي أبيض', 'White wireless keyboard', 72000, 'tech-22', { stock: 14, about: 'نحيف وهادئ بالكتابة.' }],
        ['يد تحكم لاسلكية', 'Wireless controller', 75000, 'tech-16', { was: 95000, stock: 20, about: 'تشتغل على الموبايل والحاسبة.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الجهاز أصلي ومختوم.', 2],
      ['زبون تجريبي 2', 5, 'السماعة صوتها يخبل.', 8],
      ['زبون تجريبي 3', 4, 'الشحن سريع والتعامل زين.', 16],
    ],
  },
  {
    slug: 'demo-gold',
    name: 'لُجين',
    type: 'مجوهرات',
    theme: 'jewellery',
    logo: 'jewellery-logo.png',
    accent: ['#7a2a4b', '#521630'],
    address: 'النجف، شارع الصادق',
    description: 'خواتم وقلائد وأساور بتصاميم ناعمة، مع توصيل مؤمّن لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['خواتم', 'Rings', [
        ['خاتم بحجر وردي', 'Pink stone ring', 420000, 'jewellery-1', { was: 495000, stock: 3, attributes: [{ name: 'القياس', values: ['15', '16', '17', '18'] }], about: 'حجر بقصة الزمرد وحوله فصوص ناعمة.' }],
        ['خاتم خطوبة', 'Engagement ring', 680000, 'jewellery-2', { stock: 2, attributes: [{ name: 'القياس', values: ['15', '16', '17', '18'] }], about: 'فص وسط مرفوع يلتقط الضوء.' }],
        ['خاتم متشابك', 'Crossover ring', 350000, 'jewellery-3', { stock: 5, attributes: [{ name: 'القياس', values: ['15', '16', '17', '18'] }], about: 'صفّين فصوص تلتقي بالنص.' }],
        ['خواتم ذهب ناعمة', 'Fine gold rings', 240000, 'jewellery-4', { stock: 8, attributes: [{ name: 'القياس', values: ['15', '16', '17', '18'] }], about: 'تنلبس وحدها أو سوه.' }],
      ]],
      ['قلائد', 'Necklaces', [
        ['قلادة الهلال', 'Crescent necklace', 310000, 'jewellery-5', { stock: 6, about: 'هلال مرصّع بسلسلة رفيعة.' }],
        ['قلادة القلب', 'Heart necklace', 265000, 'jewellery-6', { was: 320000, stock: 7, about: 'قلب مفتوح بفصوص على الإطار.' }],
        ['قلادة بطبقات', 'Layered necklace', 290000, 'jewellery-7', { stock: 4, about: 'ثلاث سلاسل بأطوال مختلفة.' }],
        ['قلادة لؤلؤ', 'Pearl necklace', 380000, 'jewellery-8', { stock: 3, about: 'لؤلؤ متساوي بعلبة هدية.' }],
      ]],
      ['أساور وأقراط', 'Bracelets and earrings', [
        ['سوار مضفور', 'Braided bracelet', 275000, 'jewellery-9', { stock: 6, about: 'ضفيرة مرصعة تلمع من كل جهة.' }],
        ['أقراط زرقاء', 'Blue drop earrings', 190000, 'jewellery-10', { was: 230000, stock: 5, about: 'حجر أزرق وحوله زخرفة كلاسيكية.' }],
        ['أقراط قلب زجاج', 'Glass heart earrings', 95000, 'jewellery-11', { stock: 9, about: 'خفيفة وتناسب كل يوم.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الخاتم يلمع أحلى من الصورة.', 4],
      ['زبون تجريبي 2', 5, 'العلبة فخمة والتوصيل مؤمن.', 10],
      ['زبون تجريبي 3', 4, 'القياس طلع مضبوط.', 18],
    ],
  },
  {
    slug: 'demo-toys',
    name: 'لُعبة',
    type: 'ألعاب أطفال',
    theme: 'toys',
    logo: 'toys-logo.png',
    accent: ['#e8402a', '#b22a18'],
    address: 'بغداد، زيونة',
    description: 'ألعاب آمنة لكل الأعمار من أول سنة، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['دمى ودباديب', 'Teddies and dolls', [
        ['دب بني بفيونكة', 'Brown teddy with a bow', 28000, 'toys-1', { was: 36000, stock: 18, about: 'فرو ناعم وحجم يناسب الحضن.' }],
        ['دب وردي بشريط أحمر', 'Pink bear with a ribbon', 32000, 'toys-2', { stock: 14, about: 'هدية حلوة لأعياد الميلاد.' }],
        ['دمية بفستان وردي', 'Doll in a pink dress', 38000, 'toys-3', { stock: 9, about: 'فستان دانتيل وقبعة مزينة.' }],
        ['دب بنظارات', 'Teddy in goggles', 24000, 'toys-4', { stock: 12, about: 'صغير ويوقف وحده.' }],
      ]],
      ['سيارات وروبوتات', 'Cars and robots', [
        ['سيارة حمراء مكشوفة', 'Red convertible car', 35000, 'toys-5', { stock: 10, about: 'أبواب تنفتح وعجلات تدور.' }],
        ['سيارة كلاسيك بيضاء', 'White classic car', 30000, 'toys-6', { was: 38000, stock: 13, about: 'معدن قوي وتفاصيل دقيقة.' }],
        ['روبوت معدني', 'Tin robot', 42000, 'toys-7', { stock: 7, about: 'يمشي بالمفتاح مثل ألعاب زمان.' }],
        ['تراكتور خشب', 'Wooden tractor', 26000, 'toys-8', { stock: 15, about: 'خشب أملس وألوان آمنة.' }],
      ]],
      ['بناء وتعليم', 'Building and learning', [
        ['مكعبات تركيب ملونة', 'Coloured building bricks', 45000, 'toys-9', { was: 58000, stock: 20, about: 'مئات القطع لأفكار ما تخلص.' }],
        ['قطار خشب مع سكة', 'Wooden train set', 62000, 'toys-10', { stock: 6, about: 'سكة تتركب بأكثر من شكل.' }],
        ['حلقات التوازن', 'Stacking rings', 18000, 'toys-11', { stock: 25, about: 'تعلم الألوان والأحجام من عمر سنة.' }],
        ['مكعبات الحروف', 'Alphabet blocks', 22000, 'toys-12', { stock: 16, about: 'خشب محفور لتعلم الحروف.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'ابني ما عافها من إيده.', 2],
      ['زبون تجريبي 2', 5, 'المكعبات جودتها عالية.', 9],
      ['زبون تجريبي 3', 4, 'الدب أنعم مما توقعت.', 15],
    ],
  },
  {
    slug: 'demo-sport',
    name: 'هَدَف',
    type: 'مستلزمات رياضية',
    theme: 'sports',
    logo: 'sports-logo.png',
    accent: ['#12905a', '#0a5f3a'],
    address: 'أربيل، شارع كولان',
    description: 'أحذية وكرات وأجهزة تمرين للبيت والملعب، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['أحذية', 'Shoes', [
        ['حذاء تدريب أخضر', 'Lime training shoe', 115000, 'sports-1', { was: 145000, stock: 9, attributes: SHOE_SIZES, about: 'نعل ثابت لتمارين القوة والركض.' }],
        ['حذاء أبيض كلاسيكي', 'Classic white sneaker', 85000, 'sports-2', { stock: 16, attributes: SHOE_SIZES, about: 'جلد أبيض يناسب كل يوم.' }],
        ['حذاء كرة قدم مع كرة', 'Football boots and ball', 130000, 'sports-3', { stock: 6, attributes: SHOE_SIZES, about: 'مسامير للعشب وكرة خفيفة.' }],
        ['حذاء رياضي أحمر', 'Red running shoe', 95000, 'shoes-1', { stock: 11, attributes: SHOE_SIZES, about: 'خفيف ومريح للمشي الطويل.' }],
      ]],
      ['تمرين', 'Training', [
        ['دمبل مطاط', 'Rubber dumbbells', 68000, 'sports-4', { stock: 14, about: 'زوج بقبضة معدنية ما تزلق.' }],
        ['دمبل وردي خفيف', 'Light pink dumbbells', 25000, 'sports-5', { stock: 22, about: 'للتمارين المنزلية والإطالة.' }],
        ['طقم يوغا وردي', 'Pink yoga set', 54000, 'sports-6', { was: 69000, stock: 10, about: 'سجادة ومكعب ودمبل خفيف.' }],
        ['سجادات تمرين', 'Exercise mats', 28000, 'sports-7', { stock: 26, attributes: [{ name: 'اللون', values: ['أخضر', 'بنفسجي', 'أسود'], colors: { 'أخضر': '#3f6b5c', 'بنفسجي': '#7a5fa8', 'أسود': '#22252a' } }], about: 'سماكة مريحة وسطح ما ينزلق.' }],
      ]],
      ['كرات وملحقات', 'Balls and accessories', [
        ['كرة قدم', 'Football', 32000, 'sports-8', { stock: 19, about: 'خياطة متينة وتوازن ممتاز.' }],
        ['كرات تنس', 'Tennis balls', 12000, 'sports-9', { stock: 30, about: 'علبة ثلاث كرات.' }],
        ['مطارة ماء معدنية', 'Steel water bottle', 18000, 'sports-10', { was: 24000, stock: 28, about: 'تحافظ على البرودة طول اليوم.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الحذاء خفيف ومريح.', 1],
      ['زبون تجريبي 2', 4, 'الدمبل ثقيل وصناعته زينة.', 7],
      ['زبون تجريبي 3', 5, 'الكرة ممتازة للملعب.', 14],
    ],
  },
  {
    slug: 'demo-gifts',
    name: 'باقة',
    type: 'هدايا وورد',
    theme: 'gifts',
    logo: 'gifts-logo.png',
    accent: ['#d43d6a', '#98234a'],
    address: 'بغداد، المنصور',
    description: 'باقات ورد وهدايا مغلفة وشموع لكل مناسبة، توصيل بنفس اليوم داخل بغداد. هذا متجر تجريبي.',
    categories: [
      ['ورد', 'Flowers', [
        ['باقة فاوانيا وردية', 'Pink peony bouquet', 65000, 'gifts-1', { was: 82000, stock: 8, about: 'ورد طازج يتنسق بنفس اليوم.' }],
        ['باقة ورد مشكّلة', 'Mixed rose vase', 58000, 'gifts-2', { stock: 10, about: 'أبيض ووردي بمزهرية زجاج.' }],
        ['تيوليب بمزهرية', 'Tulips in a vase', 42000, 'gifts-3', { stock: 12, about: 'ألوان ربيعية تدوم أسبوع.' }],
        ['وردة وحيدة', 'Single rose', 12000, 'gifts-4', { stock: 30, about: 'بسيطة وتوصل المعنى.' }],
        ['باقة عباد الشمس', 'Sunflower bouquet', 38000, 'gifts-5', { stock: 9, about: 'لون يفرّح أي مكان.' }],
      ]],
      ['هدايا مغلفة', 'Wrapped gifts', [
        ['علبة هدية بنفسجية', 'Purple gift box', 35000, 'gifts-6', { was: 45000, stock: 14, about: 'تغليف بشريط ذهبي وبطاقة باسمك.' }],
        ['هدية بشريط وردي', 'Gift with a pink ribbon', 30000, 'gifts-7', { stock: 17, about: 'ورق طبيعي وفيونكة كبيرة.' }],
        ['علبة شوكولاتة فاخرة', 'Luxury chocolate box', 48000, 'gifts-8', { stock: 11, about: 'قطع محشوة بنكهات مختلفة.' }],
        ['كرات شوكولاتة', 'Chocolate truffles', 26000, 'gifts-9', { stock: 20, about: 'كيلو شوكولاتة بالكاكاو.' }],
      ]],
      ['للمناسبات', 'Occasions', [
        ['بالونات ملونة', 'Coloured balloons', 22000, 'gifts-10', { stock: 25, about: 'عشر بالونات بالهيليوم.' }],
        ['كيكة عيد ميلاد', 'Birthday cake', 45000, 'gifts-11', { was: 55000, stock: 6, about: 'جوز هند وتوت مع شموع.' }],
        ['شمعة معطرة', 'Scented candle', 21000, 'home-19', { stock: 18, about: 'رائحة خشب دافئة لأمسيات الشتاء.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الورد وصل طازج وبوقته.', 1],
      ['زبون تجريبي 2', 5, 'التغليف مرتب كلش.', 4],
      ['زبون تجريبي 3', 4, 'الشوكولاتة طيبة والعلبة أنيقة.', 11],
    ],
  },
  {
    slug: 'demo-books',
    name: 'ورقة',
    type: 'مكتبة وقرطاسية',
    theme: 'books',
    logo: 'books-logo.png',
    accent: ['#2c5fb3', '#1a3e7a'],
    address: 'بغداد، شارع المتنبي',
    description: 'كتب ودفاتر وأقلام للدراسة والعمل، مع توصيل لكل محافظات العراق. هذا متجر تجريبي.',
    categories: [
      ['كتب', 'Books', [
        ['كتاب الابتكار', 'Book on innovation', 18000, 'books-1', { was: 24000, stock: 15, about: 'كيف تكبر الأفكار الصغيرة.' }],
        ['ديوان شعر', 'Poetry collection', 14000, 'books-2', { stock: 20, about: 'قصائد قصيرة تنقرأ بجلسة.' }],
        ['مجموعة كتب الأعمال', 'Business book set', 75000, 'books-3', { stock: 6, about: 'ثمان كتب للي يبدي مشروعه.' }],
        ['كتب كلاسيكية', 'Vintage classics', 40000, 'books-4', { stock: 9, about: 'طبعات قديمة بغلاف قماش.' }],
      ]],
      ['دفاتر', 'Notebooks', [
        ['دفتر جلد بني', 'Brown leather notebook', 22000, 'books-5', { stock: 18, about: 'غلاف جلد وشريط يسدّه.' }],
        ['دفتر سلك أبيض', 'White spiral notebook', 9000, 'books-6', { stock: 40, about: 'ورق سميك ما ينفذ منه الحبر.' }],
        ['دفتر ملاحظات مفتوح', 'Lay-flat journal', 16000, 'books-7', { was: 21000, stock: 22, about: 'ينفتح مستوي ويريح بالكتابة.' }],
        ['دفاتر ملونة', 'Coloured notebooks', 25000, 'books-8', { stock: 16, about: 'مجموعة تفرز بيها موادك.' }],
      ]],
      ['أقلام وأدوات', 'Pens and tools', [
        ['أقلام تلوين خشب', 'Wooden colouring pencils', 12000, 'books-9', { stock: 35, about: 'ألوان ناعمة وما تنكسر بسرعة.' }],
        ['قلم حبر', 'Fountain pen', 38000, 'books-10', { was: 49000, stock: 10, about: 'ريشة ناعمة وخط واضح.' }],
        ['أشرطة لاصقة ملونة', 'Coloured tape set', 8000, 'books-11', { stock: 28, about: 'للتغليف والأعمال اليدوية.' }],
        ['حقيبة مدرسية كحلية', 'Navy school backpack', 55000, 'books-12', { stock: 12, about: 'تتسع للابتوب ومستلزمات اليوم.' }],
      ]],
    ],
    reviews: [
      ['زبون تجريبي 1', 5, 'الدفتر ورقه ممتاز.', 3],
      ['زبون تجريبي 2', 5, 'توصيل سريع قبل الدوام.', 8],
      ['زبون تجريبي 3', 4, 'الأقلام ألوانها حلوة.', 19],
    ],
  },
]
