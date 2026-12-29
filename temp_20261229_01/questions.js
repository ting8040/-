/* 题库与计分权重
   分值单位为 0.1（12 = 1.2 分，6 = 0.6 分，5 = 0.5 分，2 = 0.2 分），用整数累加避免浮点误差。 */
const STYLE_ORDER = ['clean', 'cool', 'worldly', 'coquette', 'botanical', 'chinese', 'y2k', 'lightalt'];

const QUESTIONS = [
  {
    id: 1, page: 1, title: '刷穿搭内容，哪一类最抓你的眼球',
    options: [
      { key: 'A', text: '简约干净的高级质感基础款', scores: { clean: 12 } },
      { key: 'B', text: '利落疏离冷静气场款', scores: { cool: 12 } },
      { key: 'C', text: '柔和明艳、充满烟火女人味', scores: { worldly: 12 } },
      { key: 'D', text: '特色设计感、甜辣国风复古类', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 2, page: 1, title: '买衣服最担心踩什么坑',
    options: [
      { key: 'A', text: '看着普通，没有质感', scores: { clean: 12 } },
      { key: 'B', text: '沉闷死板，没有灵气', scores: { cool: 12 } },
      { key: 'C', text: '显得俗气艳俗', scores: { worldly: 12 } },
      { key: 'D', text: '风格过头，日常很难出门', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 3, page: 1, title: '配色偏好',
    options: [
      { key: 'A', text: '黑白灰燕麦卡其', scores: { clean: 12 } },
      { key: 'B', text: '深灰炭黑冷调低饱和', scores: { cool: 12 } },
      { key: 'C', text: '暖豆沙、砖红、奶茶柔和色', scores: { worldly: 12 } },
      { key: 'D', text: '丰富彩色、墨绿、香槟、苔藓绿等特色色系', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 4, page: 1, title: '配饰偏好',
    options: [
      { key: 'A', text: '极简素圈、几乎不戴配饰', scores: { clean: 12 } },
      { key: 'B', text: '冷感简约几何金属', scores: { cool: 12 } },
      { key: 'C', text: '温柔珍珠、柔和花朵配饰', scores: { worldly: 12 } },
      { key: 'D', text: '丝带、蝴蝶结、玉饰、水钻、不规则链条', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 5, page: 1, title: '露肤接受度',
    options: [
      { key: 'A', text: '含蓄小面积，不张扬', scores: { clean: 12 } },
      { key: 'B', text: '克制留白，不刻意露', scores: { cool: 12 } },
      { key: 'C', text: '柔和曲线，自然女人味', scores: { worldly: 12 } },
      { key: 'D', text: '半遮半掩、甜辣、不对称剪裁小露', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 6, page: 1, title: '面料偏好',
    options: [
      { key: 'A', text: '垂感针织、平整西装料', scores: { clean: 12 } },
      { key: 'B', text: '挺括有型、轮廓感面料', scores: { cool: 12 } },
      { key: 'C', text: '软糯光泽、贴身柔和面料', scores: { worldly: 12 } },
      { key: 'D', text: '缎面、棉麻、香云纱、亮面、做旧牛仔', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 7, page: 1, title: '最想在哪个场景穿出好看',
    options: [
      { key: 'A', text: '上课通勤低调耐看', scores: { clean: 12 } },
      { key: 'B', text: '实习咖啡馆清冷有距离感', scores: { cool: 12 } },
      { key: 'C', text: '约会逛街亲和好看', scores: { worldly: 12 } },
      { key: 'D', text: '出游、探店、看展、派对氛围感', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 8, page: 1, title: '最不喜欢的穿搭效果',
    options: [
      { key: 'A', text: '元素堆砌杂乱', scores: { clean: 12 } },
      { key: 'B', text: '甜腻没有距离感', scores: { cool: 12 } },
      { key: 'C', text: '清冷寡淡没有人气', scores: { worldly: 12 } },
      { key: 'D', text: '规矩死板、毫无个人特色', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 9, page: 2, title: '面对网红爆款你的选择',
    options: [
      { key: 'A', text: '只选质感基础款，拒绝花哨', scores: { clean: 12 } },
      { key: 'B', text: '优先轮廓剪裁、冷静克制款', scores: { cool: 12 } },
      { key: 'C', text: '柔和耐看、不浮夸的款', scores: { worldly: 12 } },
      { key: 'D', text: '改良小众款、复古国风、甜辣特色款', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 10, page: 2, title: '版型偏好',
    options: [
      { key: 'A', text: '合身直筒，线条干净', scores: { clean: 12 } },
      { key: 'B', text: '利落剪裁，强调肩线轮廓', scores: { cool: 12 } },
      { key: 'C', text: '柔和收腰，贴合曲线', scores: { worldly: 12 } },
      { key: 'D', text: 'A字、斜襟、低腰、不对称错位剪裁', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 11, page: 2, title: '氛围感关键词，哪个最戳你',
    options: [
      { key: 'A', text: '简约高级耐看持久', scores: { clean: 12 } },
      { key: 'B', text: '冷静疏离高智感', scores: { cool: 12 } },
      { key: 'C', text: '温柔鲜活烟火美人', scores: { worldly: 12 } },
      { key: 'D', text: '精致娇俏、东方张力、千禧活力、松弛个性', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 12, page: 2, title: '叠穿习惯',
    options: [
      { key: 'A', text: '少量叠穿，颜色统一', scores: { clean: 12 } },
      { key: 'B', text: '层次简洁，主打轮廓', scores: { cool: 12 } },
      { key: 'C', text: '同色系柔和叠穿', scores: { worldly: 12 } },
      { key: 'D', text: '纱质、宽松、不对称、国风单件搭配', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 13, page: 2, title: '鞋子偏好',
    options: [
      { key: 'A', text: '小白鞋、简约乐福鞋', scores: { clean: 12 } },
      { key: 'B', text: '尖头简约皮鞋', scores: { cool: 12 } },
      { key: 'C', text: '柔和浅口单鞋', scores: { worldly: 12 } },
      { key: 'D', text: '玛丽珍、草编鞋、新中式鞋、厚底、马丁鞋', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 14, page: 2, title: '希望别人对你穿搭评价',
    options: [
      { key: 'A', text: '舒服、质感很好', scores: { clean: 12 } },
      { key: 'B', text: '气质清冷有距离感', scores: { cool: 12 } },
      { key: 'C', text: '很有女人味、亲切好看', scores: { worldly: 12 } },
      { key: 'D', text: '精致、有韵味、有个性、很会穿', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 15, page: 2, title: '对小众风格的理解',
    options: [
      { key: 'A', text: '小众但不能脱离日常基础', scores: { clean: 12 } },
      { key: 'B', text: '小众体现在气质，不靠花哨', scores: { cool: 12 } },
      { key: 'C', text: '小众接地气，不悬浮', scores: { worldly: 12 } },
      { key: 'D', text: '小众是精致、国风、复古、松弛、个性', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 16, page: 2, title: '预算有限优先购入',
    options: [
      { key: 'A', text: '质感基础外套', scores: { clean: 12 } },
      { key: 'B', text: '强剪裁气场单品', scores: { cool: 12 } },
      { key: 'C', text: '柔和显气质上衣', scores: { worldly: 12 } },
      { key: 'D', text: '缎面、棉麻、改良国风、设计感单品', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 17, page: 3, title: '逛街第一眼关注衣服哪里',
    options: [
      { key: 'A', text: '面料做工走线', scores: { clean: 12 } },
      { key: 'B', text: '整体轮廓肩线', scores: { cool: 12 } },
      { key: 'C', text: '上身衬不衬气色', scores: { worldly: 12 } },
      { key: 'D', text: '细节设计、印花、特殊剪裁', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 18, page: 3, title: '穿搭节奏偏好',
    options: [
      { key: 'A', text: '克制简约，亮点少而精', scores: { clean: 12 } },
      { key: 'B', text: '冷静留白，干净克制', scores: { cool: 12 } },
      { key: 'C', text: '柔和丰富，温暖亲和', scores: { worldly: 12 } },
      { key: 'D', text: '甜而不腻、含蓄氛围感、鲜活、反差个性', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 19, page: 3, title: '对甜感的接受度',
    options: [
      { key: 'A', text: '几乎不喜欢甜感', scores: { clean: 12, cool: 12 } },
      { key: 'B', text: '淡淡的柔和甜就足够', scores: { worldly: 12, botanical: 12 } },
      { key: 'C', text: '精致贵气甜，拒绝廉价甜', scores: { coquette: 12 } },
      { key: 'D', text: '甜辣平衡、拒绝单纯甜腻', scores: { chinese: 6, y2k: 6, lightalt: 6 } }
    ]
  },
  {
    id: 20, page: 3, title: '春夏穿搭倾向',
    options: [
      { key: 'A', text: '纯色基础干净利落', scores: { clean: 12 } },
      { key: 'B', text: '冷调低饱和简约高级', scores: { cool: 12 } },
      { key: 'C', text: '暖调柔和氛围感', scores: { worldly: 12 } },
      { key: 'D', text: '浅粉、绿植色、暗国风、亮色、深色撞色', scores: { coquette: 6, chinese: 6, y2k: 6, lightalt: 6, botanical: 6 } }
    ]
  },
  {
    id: 21, page: 3, calibration: true, title: '肤色倾向',
    options: [
      { key: 'A', text: '冷调肤色', scores: { cool: 5, clean: 5, coquette: 5 } },
      { key: 'B', text: '暖黄/橄榄皮', scores: { botanical: 5, worldly: 5, chinese: 5 } },
      { key: 'C', text: '深暖肤色', scores: { y2k: 5, lightalt: 5, chinese: 5 } },
      { key: 'D', text: '中性肤色，冷暖都适配', scores: { clean: 2, cool: 2, worldly: 2, coquette: 2, botanical: 2, chinese: 2, y2k: 2, lightalt: 2 } }
    ]
  },
  {
    id: 22, page: 3, calibration: true, title: '日常发色',
    options: [
      { key: 'A', text: '黑茶、黑色、深棕', scores: { cool: 5, clean: 5, chinese: 5, lightalt: 5 } },
      { key: 'B', text: '奶茶、浅棕、亚麻', scores: { botanical: 5, coquette: 5, worldly: 5 } },
      { key: 'C', text: '彩色/浅亮发色', scores: { y2k: 5, lightalt: 5 } },
      { key: 'D', text: '经常换发色，不固定', scores: { clean: 2, cool: 2, worldly: 2, coquette: 2, botanical: 2, chinese: 2, y2k: 2, lightalt: 2 } }
    ]
  },
  {
    id: 23, page: 3, calibration: true, title: '脸型+五官气质',
    options: [
      { key: 'A', text: '长脸窄长、淡颜清冷', scores: { cool: 5, clean: 5 } },
      { key: 'B', text: '圆脸短宽、柔和亲切', scores: { coquette: 5, botanical: 5, worldly: 5 } },
      { key: 'C', text: '棱角强、浓颜明艳', scores: { lightalt: 5, y2k: 5, chinese: 5 } },
      { key: 'D', text: '流畅鹅蛋脸、五官均衡百搭', scores: { clean: 2, cool: 2, worldly: 2, coquette: 2, botanical: 2, chinese: 2, y2k: 2, lightalt: 2 } }
    ]
  },
  {
    id: 24, page: 3, calibration: true, title: '骨架线条&面部气质',
    options: [
      { key: 'A', text: '窄肩纤细、柔和少女感', scores: { coquette: 5, botanical: 5, clean: 5 } },
      { key: 'B', text: '宽肩舒展、轮廓强、清冷感', scores: { cool: 5, lightalt: 5, chinese: 5 } },
      { key: 'C', text: '曲线明显、女人味浓', scores: { worldly: 5, y2k: 5, chinese: 5 } },
      { key: 'D', text: '直筒利落线条、无明显曲线', scores: { clean: 5, cool: 5, lightalt: 5 } }
    ]
  }
];
