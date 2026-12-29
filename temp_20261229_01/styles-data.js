/* 8 种风格的结果文案与视觉主题 */
const MOTIFS = {
  clean: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 96V54a38 38 0 0 1 76 0v42"/><path d="M38 96V58a22 22 0 0 1 44 0v38" opacity=".55"/><path d="M60 20v76M22 76h76" opacity=".4"/><circle cx="60" cy="58" r="7" fill="currentColor" stroke="none"/><path d="M14 104h92"/></svg>`,
  cool: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="42" opacity=".4"/><path d="M36 28v64M51 28v64M69 28v64M84 28v64" opacity=".8"/><path d="M20 60h80" opacity=".32"/><circle cx="69" cy="46" r="8" fill="currentColor" stroke="none"/><path d="M24 102h72" opacity=".6"/></svg>`,
  worldly: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 102c-22 0-38-16-38-36 16 0 28 4 38 18 10-14 22-18 38-18 0 20-16 36-38 36Z"/><path d="M60 84c-12-8-18-22-18-40 16 4 26 14 30 28 4-14 14-24 30-28 0 18-6 32-18 40" opacity=".7"/><path d="M60 84V58" opacity=".5"/><circle cx="60" cy="32" r="5" fill="currentColor" stroke="none"/><circle cx="20" cy="24" r="2.5" fill="currentColor" stroke="none"/><circle cx="102" cy="26" r="2.5" fill="currentColor" stroke="none"/></svg>`,
  coquette: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 58c-8-12-20-20-34-22 2 14 8 26 18 32-10 6-16 18-18 32 14-2 26-10 34-22 8 12 20 20 34 22-2-14-8-26-18-32 10-6 16-18 18-32-14 2-26 10-34 22Z"/><circle cx="60" cy="68" r="7" fill="currentColor" stroke="none"/><path d="M54 77 45 101M66 77l9 24" opacity=".65"/><circle cx="27" cy="24" r="3" fill="currentColor" stroke="none"/><circle cx="95" cy="99" r="3" fill="currentColor" stroke="none"/></svg>`,
  botanical: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 104V28"/><path d="M60 84c-20 0-32-12-34-30 20 0 32 10 34 30ZM60 68c18 0 30-10 32-28-18 0-30 10-32 28ZM60 50c-14 0-24-9-26-24 15 0 24 9 26 24ZM60 38c12 0 21-8 23-21-13 0-21 7-23 21Z" opacity=".85"/><circle cx="60" cy="21" r="4" fill="currentColor" stroke="none"/><path d="M32 104h56" opacity=".55"/></svg>`,
  chinese: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="56" cy="52" r="32"/><path d="M56 20v64M24 52h64M33 30l46 44M79 30 33 74" opacity=".45"/><path d="M56 84v14M46 99h20" opacity=".8"/><rect x="80" y="78" width="20" height="20" rx="3" opacity=".85"/><path d="M86 88h8M90 83v10"/></svg>`,
  y2k: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M48 22c3 20 11 28 31 31-20 3-28 11-31 31-3-20-11-28-31-31 20-3 28-11 31-31Z" fill="currentColor" stroke="none"/><path d="M85 60c1.6 10.5 5.7 14.6 16.2 16.2C90.7 77.8 86.6 82 85 92.4 83.4 82 79.3 77.8 68.8 76.2 79.3 74.6 83.4 70.5 85 60Z" fill="currentColor" stroke="none" opacity=".7"/><circle cx="88" cy="32" r="10"/><circle cx="26" cy="94" r="5" fill="currentColor" stroke="none"/><path d="M20 30h14M27 23v14" opacity=".6"/></svg>`,
  lightalt: `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="60" r="42" stroke-dasharray="18 9" opacity=".5"/><path d="M66 17 33 66h25l-7 37 35-51H61l5-35Z" fill="currentColor" stroke="none"/><path d="m17 22 8 8M103 22l-8 8M19 101l8-8" opacity=".65"/></svg>`
};

const STYLES = {
  clean: {
    id: 'clean', order: 1, cn: '清楚系', en: 'Clean Girl', fullName: '清楚系 Clean Girl',
    tagline: '日系温柔恬静的轻淑女，干净舒服、精致不张扬',
    keywords: ['温柔恬静', '软糯低饱和', '精致不张扬'],
    quote: '不必硬凹酷感或性感，文静乖巧就是你的辨识度。',
    interpretation: [
      '你对「好看」的第一判断，往往落在柔和、干净、舒服上。低饱和的奶白、燕麦、浅杏、雾粉，加上软糯针织、细棉衬衫、垂感半裙，会把你衬得文静乖巧、没有攻击性；精致感藏在领口、发夹、小珍珠里，不张扬也不抢眼。',
      '你给人的感觉像日系电影里的轻淑女：温柔、安静、有分寸，但并不寡淡。Clean Girl 不是随便穿基础款，而是面料要软、颜色要柔、细节要干净。保持干净舒服的底色，再加一点点精致，不必硬凹酷感或性感，文静乖巧就是你的辨识度。'
    ],
    items: [
      { name: '软糯细针织开衫', note: '奶白、浅杏或雾粉，单穿或搭在肩上都很温柔。' },
      { name: '日系棉质 / 雪纺衬衫', note: '小领口、木耳边或细褶，精致但不夸张。' },
      { name: '低饱和 A 字半裙 / 百褶裙', note: '长度及膝或过膝，走路轻柔乖巧。' },
      { name: '细棉麻 / 垂感长裤', note: '米白、燕麦、浅卡其，宽松有度不邋遢。' },
      { name: '轻薄针织背心 / 马甲', note: '叠穿在衬衫外，增加日系层次感。' },
      { name: '芭蕾平底鞋 / 玛丽珍 / 浅口乐福鞋', note: '圆头软皮，干净舒服。' },
      { name: '小珍珠耳钉 / 细发夹 / 素色帆布包', note: '只留一两件精致小物，点到为止。' }
    ],
    colors: [
      { name: '奶油白', hex: '#F7F2E8' }, { name: '燕麦', hex: '#E4D8C4' }, { name: '浅杏', hex: '#F1DCC9' },
      { name: '雾粉', hex: '#EAD3D1' }, { name: '浅卡其', hex: '#C9B79E' }
    ],
    formula: '60% 奶油白 / 燕麦 + 25% 浅杏 / 雾粉 + 15% 浅卡其 / 浅棕，全身低饱和不超过三色',
    avoid: [
      { title: '大廓形垫肩、机车皮衣', note: '会压过你原本的温柔感。' },
      { title: '高饱和荧光色、大面积深黑', note: '容易破坏干净柔和的气质。' },
      { title: '破洞、铆钉、重金属元素过多', note: '和文静乖巧的底色冲突。' },
      { title: '厚底重靴、夸张露肤', note: '会显得用力，不够轻盈。' },
      { title: '廉价亮面、硬挺面料', note: '软糯质感才是 Clean Girl 的关键。' }
    ],
    mixes: [
      { scene: '通勤 / 上课', en: 'COMMUTE', formula: '软糯开衫 + 棉质衬衫 + 过膝 A 字裙 + 乐福鞋', tip: '同色系浅色叠加，发夹和耳钉二选一。' },
      { scene: '周末 / 咖啡', en: 'WEEKEND', formula: '细针织背心 + 白衬衫 + 燕麦直筒裤 + 芭蕾平底鞋', tip: '袖口挽一点，干净又乖巧。' },
      { scene: '约会 / 看展', en: 'GALLERY', formula: '雾粉针织 + 米白缎面半裙 + 小珍珠耳钉 + 玛丽珍鞋', tip: '只保留缎面一个亮点，精致不张扬。' }
    ],
    references: [
      { name: '苍井优', role: '演员 · 日系轻淑女', note: '柔和低饱和的日系轻淑女气质，干净、文静又带一点灵气。' },
      { name: '森绘梨佳', role: '模特 · 日系清透感', note: '清透干净的日系妆容与穿搭，软糯低饱和，精致不张扬。' }
    ],
    theme: { bg: '#F5F0E6', ink: '#2E2B27', accent: '#967459', soft: '#E3D6C4', muted: '#756B60', line: 'rgba(46,43,39,.13)' }
  },

  cool: {
    id: 'cool', order: 2, cn: '冷都女', en: 'Cool Urbanite', fullName: '冷都女',
    tagline: '疏离破碎的高智冷淡，古早欧美都市里的克制酷感',
    keywords: ['高智冷淡', '古早欧美都市', '疏离破碎感'],
    quote: '冷都女的酷，不靠张扬，靠克制里的情绪暗流。',
    interpretation: [
      '你天然会被深色系、利落皮衣、修身裤靴吸引，喜欢古早欧美都市的冷感：炭黑、深灰、冷棕、暗酒红，皮革与针织碰撞，肩线利落、线条克制。你不靠甜或露肤取胜，而是用情绪氛围让人移不开眼。',
      '你的疏离里带一点破碎和高智：慢热、边界感强、不讨好，像老电影里的都市女主角，外表冷静克制，内里有情绪暗流。冷都女的酷不是街头张牙舞爪，而是皮衣配修身裤靴的干净利落，加一点金属配饰和冷调妆容，克制但有压迫感。'
    ],
    items: [
      { name: '复古皮衣 / 机车夹克', note: '哑光或微做旧皮质，短款更利落。' },
      { name: '修身直筒 / 微喇裤', note: '黑色、炭灰、深酒红，贴合但不紧绷。' },
      { name: '窄筒短靴 / 尖头长靴', note: '鞋型利落，撑起冷都气场。' },
      { name: '深色高领 / 修身针织', note: '黑灰、冷棕，单穿或做内搭都高级。' },
      { name: '冷调衬衫 / 西装外套', note: '肩线明确，线条克制。' },
      { name: '金属耳圈 / 冷色墨镜 / 硬挺肩包', note: '小面积提亮，增加古早都市感。' },
      { name: '暗色吊带 / 露锁骨上衣', note: '克制留白，不刻意性感。' }
    ],
    colors: [
      { name: '炭黑', hex: '#222427' }, { name: '深灰', hex: '#3E4247' }, { name: '冷棕', hex: '#5A4A42' },
      { name: '暗酒红', hex: '#5C2F35' }, { name: '冷银', hex: '#C5CBD0' }
    ],
    formula: '55% 炭黑 / 深灰 + 25% 冷棕 / 暗酒红 + 15% 冷银 + 5% 肤色留白，全身不超过三色',
    avoid: [
      { title: '甜腻粉、层叠蝴蝶结、蕾丝', note: '会和清冷疏离感打架。' },
      { title: '宽松运动卫衣、可爱卡通图案', note: '会削弱古早都市的利落感。' },
      { title: '暖调高饱和撞色', note: '容易显得嘈杂，破坏情绪氛围。' },
      { title: '软塌、起球、没骨感的面料', note: '撑不起修身裤靴的线条。' },
      { title: '为了「显亲和」硬穿乖巧甜美，或靠大面积露肤硬凹性感', note: '克制与分寸，才是冷都女的底气。' }
    ],
    mixes: [
      { scene: '实习 / 通勤', en: 'OFFICE', formula: '深灰修身针织 + 黑色微喇裤 + 皮衣 + 窄筒短靴', tip: '内搭和裤子同色，皮衣增加古早都市酷感。' },
      { scene: '咖啡 / 独处', en: 'CAFE', formula: '冷棕高领 + 深色直筒牛仔 + 长款皮衣 / 大衣 + 尖头短靴', tip: '加一只冷银耳圈，全身一个反光点就够。' },
      { scene: '看展 / 夜晚', en: 'NIGHT', formula: '黑色吊带 + 暗酒红半裙 + 短款皮衣 + 冷色墨镜', tip: '露肤克制，靠皮革和暗色撑起情绪氛围。' }
    ],
    references: [
      { name: 'Rosé', role: '歌手 · 冷调私服', note: '常以深色、修身线条与冷调单品出镜，疏离又克制。' },
      { name: '郑秀文', role: '歌手 · 演员 · 早期酷感造型', note: '早期造型偏古早欧美都市酷感，皮衣、深色与利落线条很有情绪氛围。' }
    ],
    theme: { bg: '#EDEFF1', ink: '#22262B', accent: '#566675', soft: '#C9D0D7', muted: '#68727C', line: 'rgba(34,38,43,.14)' }
  },

  worldly: {
    id: 'worldly', order: 3, cn: '世俗美', en: 'Worldly Charm', fullName: '世俗美',
    tagline: '明艳舒展、浓而不俗，自带大方舒展的女人味',
    keywords: ['明艳舒展', '古典柔和', '浓而不俗'],
    quote: '明艳但不过火，大方但不咄咄逼人。',
    interpretation: [
      '你适合的不是寡淡清冷，而是有血色、有明艳度的美：正红、朱砂、酒红、暖金、米白与墨绿，缎面、丝质、收腰剪裁和柔和曲线，会把你衬得大方舒展。你的艳丽是古典柔和的，不靠暴露或攻击性，而是颜色、面料和仪态一起撑起来的女人味。',
      '你的好看在于「浓而不俗」：明艳但不过火，大方但不咄咄逼人。世俗美不是艳俗，而是懂得自己的优势——一点红唇、一件收腰裙、一对珍珠耳饰，就能把气色和存在感提起来。你不需要装嫩或装冷，舒展、温润、有分寸的艳丽，就是最属于你的风格。'
    ],
    items: [
      { name: '收腰缎面连衣裙 / 茶歇裙', note: '柔和勾勒曲线，V 领或方领留一点呼吸感。' },
      { name: '丝质衬衫', note: '香槟、米白、朱砂或墨绿，垂感好、带哑光光泽。' },
      { name: '小香风短外套', note: '米白、暖金或酒红，精致大方。' },
      { name: '高腰 A 字中长半裙', note: '缎面或垂感面料，走路有柔和弧度。' },
      { name: '软糯收腰针织', note: '暖杏、豆沙、酒红，贴合但不紧绷。' },
      { name: '珍珠耳饰 / 细金项链 / 玉石小配饰', note: '圆润光泽，衬古典柔和感。' },
      { name: '尖头浅口单鞋 / 低跟玛丽珍', note: '米色、酒红、香槟金最稳妥。' }
    ],
    colors: [
      { name: '朱砂红', hex: '#B23A2E' }, { name: '酒红', hex: '#7A2E35' }, { name: '暖金', hex: '#C9A15E' },
      { name: '米白', hex: '#F5EBDD' }, { name: '墨绿', hex: '#3F5447' }
    ],
    formula: '45% 米白 / 香槟 + 30% 朱砂 / 酒红 + 15% 暖金 + 10% 墨绿 / 深棕压住艳丽',
    avoid: [
      { title: '全身冷灰、冷黑、无血色', note: '会把明艳感压下去。' },
      { title: '荧光色与廉价亮面', note: '明艳不等于刺眼，要选带一点灰度的浓色。' },
      { title: '过于硬朗的宽肩男装、工装', note: '偶尔混搭可以，全身会盖住柔和曲线。' },
      { title: '幼稚甜腻的蝴蝶结、水钻堆叠', note: '和古典大方的女人味不匹配。' },
      { title: '大面积露肤却没有重点', note: '容易从明艳变成艳俗。' }
    ],
    mixes: [
      { scene: '通勤 / 上课', en: 'COMMUTE', formula: '米白丝质衬衫 + 酒红 A 字半裙 + 珍珠耳钉 + 浅口单鞋', tip: '用中性色压住红，明艳但得体。' },
      { scene: '周末 / 逛街', en: 'WEEKEND', formula: '暖杏收腰针织 + 墨绿缎面半裙 + 细金项链 + 低跟玛丽珍', tip: '颜色浓淡平衡，舒展大方。' },
      { scene: '约会 / 聚餐', en: 'DINNER', formula: '朱砂收腰连衣裙 + 小香风短外套 + 珍珠耳饰 + 香槟金小包', tip: '全身一个红色主角，浓而不俗。' }
    ],
    references: [
      { name: '韩孝周', role: '演员 · 大方明艳', note: '舒展大方的明艳感，浓而不俗，自带温润女人味。' },
      { name: '景甜', role: '演员 · 古典艳丽', note: '古典柔和的艳丽感，缎面、红唇与珍珠很衬她的贵气。' }
    ],
    theme: { bg: '#F6EAE0', ink: '#3A2620', accent: '#A64535', soft: '#E8C9B7', muted: '#816157', line: 'rgba(58,38,32,.13)' }
  },

  coquette: {
    id: 'coquette', order: 4, cn: '娇俏千金', en: 'Coquette', fullName: 'Coquette 娇俏千金',
    tagline: '精致娇柔、甜而不腻，轻盈贵气的少女感',
    keywords: ['娇俏千金', '轻盈贵气', '甜而不腻'],
    quote: '甜而不腻，是千金感最轻盈的分寸。',
    interpretation: [
      '你对蝴蝶结、蕾丝、缎面、珍珠这些精致细节没有抵抗力，但你适合的不是厚重甜腻的公主风，而是轻盈贵气的少女感：奶油白、浅粉、香槟、浅蓝，收腰短外套、蕾丝边、蝴蝶结，甜度刚好，精致但不繁琐。',
      '你的娇俏里带着被好好宠爱过的底气，像千金小姐一样讲究细节，却不会盛气凌人。Coquette 的关键是「甜而不腻」：全身只留一个甜味主角，其余用浅色基础款留白，材质选细腻的蕾丝、缎面和软针织，让少女感显得轻盈、干净、有贵气。'
    ],
    items: [
      { name: '蝴蝶结针织 / 蕾丝边上衣', note: '浅粉、奶油白、香槟色，甜度刚好。' },
      { name: '小香风短外套', note: '奶白、浅粉或黑色滚边，精致贵气。' },
      { name: '蕾丝边吊带 / 内搭', note: '叠穿在针织或外套里，若隐若现。' },
      { name: '缎面 / 蕾丝半裙', note: '过膝或短款 A 字，配芭蕾鞋或长袜。' },
      { name: '芭蕾平底鞋 / 玛丽珍鞋', note: '缎面、漆皮、圆头，娇俏轻盈。' },
      { name: '珍珠耳钉 / 蝴蝶结发夹 / 细丝带', note: '二选一就够，不要抢戏。' },
      { name: '绗缝小包 / 迷你手提包', note: '奶油白、樱桃红或香槟色。' }
    ],
    colors: [
      { name: '奶油白', hex: '#F8F0E6' }, { name: '浅粉', hex: '#F0CDD3' }, { name: '香槟金', hex: '#D9BC8C' },
      { name: '浅蓝', hex: '#C9D9E6' }, { name: '樱桃红', hex: '#C0455A' }
    ],
    formula: '55% 奶油白 / 浅粉 + 25% 香槟金 + 15% 浅蓝 + 5% 樱桃红点睛',
    avoid: [
      { title: '蝴蝶结、蕾丝、珍珠、水钻全部堆上身', note: '甜度超载会像演出服。' },
      { title: '廉价亮面涤纶与硬挺蕾丝', note: '材质不够细腻，会拉低精致感。' },
      { title: '全身高饱和芭比粉', note: '选浅粉、奶油白、香槟色更显轻盈贵气。' },
      { title: '宽松街头风、暗黑重金属', note: '会吞掉你的娇俏少女感。' },
      { title: '厚重老气的大廓形', note: '压个子也压气质，轻盈才是关键。' }
    ],
    mixes: [
      { scene: '日常 / 上课', en: 'DAILY', formula: '蝴蝶结针织 + 浅色直筒牛仔 + 芭蕾平底鞋 + 珍珠耳钉', tip: '牛仔中和甜度，日常穿不夸张。' },
      { scene: '约会 / 下午茶', en: 'DATE', formula: '蕾丝边吊带 + 小香风短外套 + 缎面半裙 + 玛丽珍鞋', tip: '全身只留缎面一个亮点，轻盈贵气。' },
      { scene: '探店 / 拍照', en: 'CAFE HOP', formula: '短款针织 + 蕾丝边半裙 + 蝴蝶结发夹 + 绗缝小包', tip: '发夹和耳饰只选一样，留白更出片。' }
    ],
    references: [
      { name: '张元英', role: '歌手 · 轻盈千金感', note: '蝴蝶结、蕾丝、浅色系与精致配饰，把娇俏千金感穿得轻盈贵气。' }
    ],
    theme: { bg: '#F8ECE9', ink: '#3E262C', accent: '#B24A5A', soft: '#EBC7C7', muted: '#886067', line: 'rgba(62,38,44,.12)' }
  },

  botanical: {
    id: 'botanical', order: 5, cn: '草木系', en: 'Botanical', fullName: '草木系',
    tagline: '淡人美学，像草木一样清新松弛、温润有生机',
    keywords: ['淡人美学', '植物呼吸感', '安静有灵气'],
    quote: '越不刻意，越接近自然，越能显出你的灵气。',
    interpretation: [
      '你身上有一种不刻意的淡人感：不急着表达，不喜欢用力打扮，却像窗边的绿植一样安静、温润、有生机。你会被灰绿、米、咖这些低饱和自然色打动，喜欢轻盈、有呼吸感的面料，宽松但有形状的剪裁，整个人透着清新松弛。',
      '草木系不是土气森女，也不是只能拍照的棉麻风，而是一种「安静有灵气」的生活状态：面料要轻，颜色要淡，轮廓要舒展。你不需要靠繁复元素或浓妆证明自己，越不刻意、越接近自然状态，越能显出你身上的干净和生命力。'
    ],
    items: [
      { name: '轻薄棉麻衬衫', note: '灰绿、米白、浅咖，略宽松有自然褶皱。' },
      { name: '细针织 / 薄毛衫', note: '燕麦、豆绿、灰绿，软而轻盈。' },
      { name: '垂感阔腿裤 / 棉麻长裙', note: '米色、咖色、灰绿，走路自在有呼吸感。' },
      { name: '灰绿 / 卡其轻外套', note: '春秋叠穿，轻便不厚重。' },
      { name: '白色纯棉 / 亚麻长裙', note: '干净轻盈，带一点自然的仙气。' },
      { name: '帆布托特 / 草编包', note: '天然材质，日常实用。' },
      { name: '木质手镯 / 做旧银饰 / 编织细腰带', note: '点到为止，不抢戏。' }
    ],
    colors: [
      { name: '灰绿', hex: '#9AA98D' }, { name: '米白', hex: '#F2EDDF' }, { name: '燕麦', hex: '#E4D8C2' },
      { name: '浅咖', hex: '#B79D82' }, { name: '树皮棕', hex: '#7E6651' }
    ],
    formula: '50% 米白 / 燕麦 + 30% 灰绿 / 豆绿 + 20% 浅咖 / 树皮棕，全身柔和自然',
    avoid: [
      { title: '大面积荧光色、金属亮面', note: '会破坏自然呼吸感。' },
      { title: '紧身束缚、过度露肤', note: '舒展自在才是你的底色。' },
      { title: '满身蕾丝、蝴蝶结等甜腻元素', note: '会盖住你的通透和灵气。' },
      { title: '全身深黑与冷硬皮革', note: '偶尔混搭可以，全身会显得沉重。' },
      { title: '粗糙扎人的伪森系麻布', note: '轻盈、细密、柔软的面料更关键。' }
    ],
    mixes: [
      { scene: '通勤 / 上课', en: 'COMMUTE', formula: '轻薄棉麻衬衫 + 米色阔腿裤 + 帆布托特 + 浅色平底鞋', tip: '同色系米白打底，加一条灰绿细丝巾，松弛不随便。' },
      { scene: '周末 / 公园', en: 'PARK', formula: '灰绿薄针织 + 白色棉麻长裙 + 木质手镯 + 草编包', tip: '全身不超过三个颜色，让面料和轮廓自己说话。' },
      { scene: '咖啡 / 看展', en: 'GALLERY', formula: '灰绿轻外套 + 白 T + 浅咖直筒裤 + 做旧银饰', tip: '加一点城市感，依然安静有灵气。' }
    ],
    references: [
      { name: '金高银', role: '演员 · 淡人松弛', note: '不刻意的清淡穿搭与松弛气质，像草木一样自然有呼吸感。' },
      { name: '刘浩存', role: '演员 · 清新灵气', note: '干净清新的少女感，灰绿、米色与轻盈面料衬出安静灵气。' }
    ],
    theme: { bg: '#EEF0E6', ink: '#283127', accent: '#5C6E44', soft: '#CDD6BE', muted: '#66705E', line: 'rgba(40,49,39,.13)' }
  },

  chinese: {
    id: 'chinese', order: 6, cn: '中式辣感', en: 'Modern Oriental', fullName: '中式辣感',
    tagline: '东方曲线里的克制锋芒，贵气有张力的含蓄辣感',
    keywords: ['东方曲线', '含蓄带辣', '贵气张力'],
    quote: '东方曲线里的辣，含蓄、克制，却有攻击性。',
    interpretation: [
      '你适合的东方美不是温顺乖巧，也不是单纯露肤的性感，而是以旗袍、新中式剪裁为底，把东方曲线和克制的攻击性结合在一起：立领、斜襟、盘扣、收腰、开衩，漆红、墨绿、墨黑与香槟金，贵气里带着一点「不好惹」的张力。',
      '你的辣是含蓄的、有分寸的：不靠大面积暴露，而是用合身剪裁勾出曲线，用东方元素撑起气场，再用一件现代单品把复古拉回日常。刚柔并济、收放有度，既有古典韵味又有明艳攻击性，这才是中式辣感最贵气的地方。'
    ],
    items: [
      { name: '改良旗袍 / 收腰新中式连衣裙', note: '立领、盘扣、开衩，合身但不紧绷。' },
      { name: '新中式收腰上衣 / 斜襟衬衫', note: '暗纹提花或纯色，肩线利落、腰部收拢。' },
      { name: '盘扣马甲 / 立领短外套', note: '叠穿在白 T 或修身针织外，层次分明。' },
      { name: '香云纱 / 缎面半裙', note: '过膝直筒或鱼尾版型，光泽内敛，勾勒曲线。' },
      { name: '暗纹阔腿西裤 / 修身长裤', note: '墨绿、炭黑、酒红，走动有低调光泽。' },
      { name: '玉饰 / 漆器耳环 / 缎面发簪 / 珍珠耳饰', note: '选一样做主角，贵气不堆砌。' },
      { name: '新中式尖头鞋 / 细跟短靴', note: '鞋型利落，撑起气场。' }
    ],
    colors: [
      { name: '漆红', hex: '#8E2F2B' }, { name: '墨绿', hex: '#3F5445' }, { name: '墨黑', hex: '#1F1D1A' },
      { name: '香槟金', hex: '#C9A86A' }, { name: '宣纸白', hex: '#EFE6D6' }
    ],
    formula: '40% 墨黑 / 宣纸白打底 + 35% 漆红 / 墨绿 + 20% 香槟金 + 5% 玉色点缀',
    avoid: [
      { title: '全身堆满盘扣、流苏、刺绣、发簪', note: '像演出服，日常穿不出去。' },
      { title: '廉价亮面提花与硬挺化纤', note: '东方感很吃面料，选哑光、有肌理感的材质。' },
      { title: '宽大松垮、没有轮廓的茶服', note: '会显得没精神，至少要保留一处利落线条。' },
      { title: '高饱和荧光色', note: '会破坏东方色系本来的沉稳与贵气。' },
      { title: '靠大面积露肤硬凹性感，或配厚重古装妆容', note: '克制比堆砌更高级。' }
    ],
    mixes: [
      { scene: '日常 / 通勤', en: 'DAILY', formula: '新中式收腰上衣 + 深色直筒牛仔 + 新中式尖头鞋', tip: '上衣选纯色暗纹，配饰只留一只玉镯，东方感刚好。' },
      { scene: '看展 / 探店', en: 'GALLERY', formula: '盘扣马甲 + 白 T + 墨绿暗纹阔腿裤 + 金属耳圈', tip: '用白 T 和金属把中式元素拉回现代，复古不老气。' },
      { scene: '晚餐 / 约会', en: 'DINNER', formula: '香云纱收腰半裙 + 黑色修身针织 + 漆红小包 + 缎面发簪', tip: '全身一个漆红亮点，勾勒曲线但克制。' }
    ],
    references: [
      { name: '钟楚曦', role: '演员 · 新中式张力', note: '很会把旗袍与新中式剪裁穿出现代感，明艳、利落、有攻击性。' },
      { name: '王楚然', role: '演员 · 东方曲线', note: '古典柔和的东方曲线与贵气感，含蓄里带一点辣。' }
    ],
    theme: { bg: '#F1E8DC', ink: '#241F1B', accent: '#8E2F2B', soft: '#DCC8AB', muted: '#736156', line: 'rgba(36,31,27,.14)' }
  },

  y2k: {
    id: 'y2k', order: 7, cn: '千禧辣妹', en: 'Y2K Sweet & Spicy', fullName: 'Y2K千禧辣妹',
    tagline: '古早千禧的甜酷鲜活，元气里带一点稚嫩的媚感',
    keywords: ['古早千禧', '甜酷鲜活', '稚嫩媚感'],
    quote: '甜酷鲜活，带一点稚嫩的媚感，像千禧年的女主角。',
    interpretation: [
      '你身上有很鲜活的千禧能量：喜欢低饱和粉紫、亮色块、毛绒、闪片、细带这些小而亮的元素，穿衣服像在玩一场复古换装游戏。你的辣不是成熟攻击型，而是元气、古灵精怪，带一点稚嫩的媚感，像千禧年 MV 里的女主角。',
      'Y2K 千禧辣妹最适合你的地方，是允许你甜、允许你辣、允许你多变：细带吊带配低腰裤、毛绒针织配短裙、闪片小包配厚底鞋。关键在「古早感」和「收」：保留一两件千禧标志单品，其余用低饱和粉紫、银灰或牛仔蓝压住，甜酷鲜活但不杂乱。'
    ],
    items: [
      { name: '细带吊带 / 挂脖上衣', note: '低饱和粉紫、奶油黄、薄荷蓝，贴身但不紧绷。' },
      { name: '低腰直筒 / 微喇牛仔裤', note: '微宽松版型，带一点古早千禧洗水感。' },
      { name: '毛绒针织 / 短款毛绒外套', note: '粉紫、奶白、浅灰，软糯有少女感。' },
      { name: '百褶短裙 / 低腰工装裙', note: '灰、卡其、牛仔，甜酷平衡。' },
      { name: '闪片小包 / 亮色腋下包 / 彩色串珠包', note: '小面积闪亮，千禧味十足。' },
      { name: '厚底运动鞋 / 厚底玛丽珍 / 中筒靴', note: '选轻一点的厚底，元气不笨重。' },
      { name: '彩色发夹 / 发圈 / 细框墨镜 / 蝴蝶结头巾', note: '选一两件，古灵精怪。' }
    ],
    colors: [
      { name: '低饱和粉紫', hex: '#C9A6D6' }, { name: '奶油黄', hex: '#F2D98C' }, { name: '薄荷蓝', hex: '#B9DCE0' },
      { name: '银灰', hex: '#C7CBD1' }, { name: '牛仔蓝', hex: '#7C93B0' }
    ],
    formula: '50% 牛仔蓝 / 银灰 / 炭黑打底 + 30% 低饱和粉紫 + 15% 奶油黄 / 薄荷蓝亮色块 + 5% 闪片银',
    avoid: [
      { title: '全身高饱和糖果色同时出现', note: '颜色超过三个容易杂乱。' },
      { title: '廉价薄透、起球的紧身面料', note: '千禧风也要有质感，选厚实棉与牛仔。' },
      { title: '全身堆满 Logo、卡通图案', note: '保留一个重点，其余用纯色留白。' },
      { title: '过厚过重的松糕底鞋', note: '笨重会压掉元气，鞋要轻。' },
      { title: '过于成熟老气的通勤套装、全暗黑极简', note: '和千禧甜酷感不搭。' }
    ],
    mixes: [
      { scene: '日常 / 上课', en: 'DAILY', formula: '细带吊带 + 白 T 叠穿 + 低腰直筒牛仔 + 厚底运动鞋 + 银色小包', tip: '只保留银色一个亮点，日常又时髦。' },
      { scene: '周末 / 逛街', en: 'WEEKEND', formula: '毛绒短外套 + 百褶短裙 + 长袜 + 厚底玛丽珍 + 彩色发夹', tip: '上厚下短，甜度交给毛绒和短裙，辣度交给鞋袜。' },
      { scene: '派对 / 拍照', en: 'PARTY', formula: '亮色细带吊带 + 低腰微喇裤 + 闪片小包 + 细框墨镜', tip: '上紧下松，颜色选一个主角，千禧复古辣妹感拉满。' }
    ],
    references: [
      { name: 'Angelababy', role: '演员 · 早期千禧造型', note: '早期千禧造型偏古早甜酷，粉紫、亮色与细带元素很有元气。' },
      { name: '徐若瑄', role: '歌手 · 演员 · 千禧复古', note: '千禧年代的复古辣妹感，甜美里带一点稚嫩的媚感。' }
    ],
    theme: { bg: '#F2EEF7', ink: '#26232C', accent: '#B4508C', soft: '#E9D5EC', muted: '#6B6378', line: 'rgba(38,35,44,.12)' }
  },

  lightalt: {
    id: 'lightalt', order: 8, cn: '轻亚风', en: 'Light Alt', fullName: '轻亚风',
    tagline: '冷丧疏离的低欲望感，游离世外的简约酷感',
    keywords: ['冷丧疏离', '低欲望', '游离感'],
    quote: '不讨好，不喧哗，保留一点游离世外的距离感。',
    interpretation: [
      '你对主流甜美和用力时髦都提不起兴趣，更容易被冷灰、洗水黑、做旧、解构、网纱、金属这些小面积亚文化元素吸引。但你喜欢的不是张扬朋克或全黑哥特，而是淡淡的冷感、低欲望、不讨好，像游离在热闹之外的人，安静、疏离、有自己的距离感。',
      '轻亚风的迷人之处在于「轻」：亚文化元素只占一小部分，整体是简约酷感混搭，不浮夸、不堆砌，也不急着被理解。你可以用做旧卫衣配洗水牛仔，也可以用简约皮衣配冷灰针织；保留一点冷丧和松弛距离感，那种「我不需要讨好谁」的态度，就是最抓人的地方。'
    ],
    items: [
      { name: '做旧 / 洗水连帽卫衣', note: '灰黑、炭灰、褪色酒红，宽松但不邋遢。' },
      { name: '简约皮衣 / 短款夹克', note: '哑光皮质，线条干净，不堆砌铆钉。' },
      { name: '洗水直筒牛仔', note: '灰蓝、烟灰，带一点旧感。' },
      { name: '灰黑工装裤 / 工装半裙', note: '有口袋、有量感，低调酷感。' },
      { name: '网纱 / 镂空长袖打底', note: '小面积叠穿，若隐若现的层次。' },
      { name: '马丁靴 / 厚底机车靴 / 复古运动鞋', note: '鞋型利落，舒服能走路。' },
      { name: '小面积银色链条 / 耳骨夹 / 做旧斜挎包', note: '点到为止，不浮夸。' }
    ],
    colors: [
      { name: '洗水黑', hex: '#2B2B2D' }, { name: '烟灰', hex: '#777A7E' }, { name: '冷灰蓝', hex: '#6B7F92' },
      { name: '暗橄榄', hex: '#5C6248' }, { name: '冷银', hex: '#C4C8CC' }
    ],
    formula: '55% 洗水黑 / 烟灰 + 30% 冷灰蓝 / 暗橄榄 + 15% 冷银 / 褪色酒红，整体低饱和',
    avoid: [
      { title: '全身堆满尖刺、铆钉、铁链、夸张妆容', note: '用力过猛，失去松弛感。' },
      { title: '甜美蕾丝、蝴蝶结、亮片', note: '和冷丧疏离感冲突。' },
      { title: '全身纯黑且没有层次', note: '用不同材质和一点灰、银或肤色留白，避免沉闷。' },
      { title: '荧光亮色、大 Logo', note: '会打破低欲望的冷感。' },
      { title: '廉价亮面人造革、不合脚的厚底靴', note: '质感和舒服度都很重要。' }
    ],
    mixes: [
      { scene: '日常 / 上课', en: 'DAILY', formula: '做旧卫衣 + 洗水直筒牛仔 + 复古运动鞋 + 冷银耳圈', tip: '全身灰黑蓝，一只耳圈提亮，低调有态度。' },
      { scene: '周末 / 探店', en: 'WEEKEND', formula: '简约皮衣 + 白 T + 灰黑工装半裙 + 马丁靴', tip: '白 T 和半裙中和皮衣的攻击性，酷感刚刚好。' },
      { scene: '看展 / 夜晚', en: 'NIGHT', formula: '网纱打底 + 黑色吊带裙 + 做旧斜挎包 + 耳骨夹', tip: '网纱只露一点，其他保持干净，冷感层次自然出来。' }
    ],
    references: [
      { name: '孙彩瑛', role: '歌手 · 冷感轻亚', note: '冷丧疏离、低欲望的酷感，小面积亚文化元素与简约混搭很典型。' }
    ],
    theme: { bg: '#ECEDEF', ink: '#232428', accent: '#586A7E', soft: '#C9CED4', muted: '#676B73', line: 'rgba(35,36,40,.14)' }
  }
};
