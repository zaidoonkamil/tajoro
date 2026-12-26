/**
 * What scripts/seedDemoStore.js builds: one entry per demo shop. Photos sit
 * beside this file, from Unsplash (free to use, https://unsplash.com/license).
 *
 * categories: [Arabic name, English name, products]
 * products:   [Arabic name, English name, price, photo, extras]
 * reviews:    [customer, rating, comment, days ago]
 */
const SHOE_SIZES = [{ name: 'المقاس', values: ['38', '39', '40', '41', '42', '43'] }]
const CLOTHES_SIZES = { name: 'المقاس', values: ['S', 'M', 'L', 'XL'] }

const STORAGE = (small, large) => ['السعة', [['128GB', small], ['256GB', large]]]
const VOLUME = (small, large) => ['الحجم', [['50 مل', small], ['100 مل', large]]]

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
]
