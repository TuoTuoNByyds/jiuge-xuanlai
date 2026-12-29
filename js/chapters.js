/* 《九歌·玄籁》叙事数据与场域参数 */
(function (global) {
  'use strict';
  var JG = global.JG = global.JG || {};

  var BASE = {
    colA: [0.031, 0.059, 0.098],   // 深渊墨蓝 #080F19
    colB: [0.090, 0.141, 0.176],   // 暗海青 #17242D
    accent: [0.851, 0.855, 0.812], // 玉白 #D9D9CF
    stars: 0.35,
    nebula: 0.45,
    fog: 0.25,
    sun: 0.0,
    sunY: 0.15,
    water: 0.0,
    mountain: 0.0,
    vortex: 0.0,
    tracks: 0.0,
    orbit: 0.0,
    grow: 0.0,
    fracture: 0.0,
    phoenix: 0.0,
    glow: 0.35,
    rain: 0.0,
    split: 0.0,
    exposure: 1.0
  };

  function mix(overrides) {
    var p = {};
    for (var k in BASE) {
      p[k] = (overrides && overrides[k] !== undefined) ? overrides[k] : BASE[k];
    }
    return p;
  }

  /* 十一枚场域印记：抽象精神意象，非神灵图标 */
  var SIGILS = [
    // 01 初始共鸣
    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none"/>',
    // 02 云气流变
    '<path d="M3 15.5c3.2-4.2 5.6-4.2 8.4-1.2 2.4 2.6 4.8 2.2 9.6-3.8"/><path d="M4 9.8c3.4-2.6 6.2-2 8.4.8 2 2.5 4.6 2.3 7.6-1"/>',
    // 03 阴阳命轨
    '<path d="M4 18c4.5 0 5.2-12 9.5-12 2.6 0 3 4.5 6.5 4.5"/><path d="M4 6c4.6 0 5.4 12 9.8 12 2.5 0 3.1-4.5 6.2-4.5"/>',
    // 04 兰生之息
    '<path d="M12 20V7"/><path d="M12 14C8.6 13.4 6.5 10.8 6.2 7.4c3.4.5 5.3 2.8 5.8 6.6Z"/><path d="M12 11.5c3.3-.5 5.3-2.8 5.7-6.1-3.4.5-5.2 2.6-5.7 6.1Z"/>',
    // 05 日曜天穹
    '<path d="M5.5 16a6.5 6.5 0 0 1 13 0"/><path d="M3 16h18"/><path d="M12 3.5v2.2M5.2 6.8l1.5 1.5M18.8 6.8l-1.5 1.5M2.8 11.5h2M19.2 11.5h2"/>',
    // 06 远水寻踪
    '<path d="M2.5 15.5c2.6-1.5 4.4-1.5 7 0s4.4 1.5 7 0 3.5-1.2 5-.4"/><path d="M2.5 19c2.6-1.4 4.4-1.4 7 0s4.4 1.4 7 0 3.5-1.1 5-.3"/><path d="M8.8 10.2c2.2 1.4 5.6 1.4 7.8 0l-1.1 2.1H9.9L8.8 10.2Z"/><path d="M12.5 4.6v5.2"/>',
    // 07 洞庭秋声
    '<path d="M2.5 13.5c2.4-1.3 4.2-1.3 6.6 0"/><path d="M14.9 13.5c2.4-1.3 4.2-1.3 6.6 0"/><path d="M2.5 17c2.4-1.3 4.2-1.3 6.6 0"/><path d="M14.9 17c2.4-1.3 4.2-1.3 6.6 0"/><path d="M12 4.5c1.8 2.3 1.8 4.4 0 6.4-1.8-2-1.8-4.1 0-6.4Z"/>',
    // 08 沧溟深流
    '<path d="M12 12c0-2 1.8-3.2 3.5-2.6 2 .7 2.5 3.4 1 5-1.9 2-5.3 1.7-7-.4-2-2.4-1.5-6.1 1.2-7.8 3-1.9 7.1-.7 8.8 2.5"/>',
    // 09 幽谷寻灵
    '<path d="M2 18.5 8 9.5l3.2 4.6L15.5 6l6.5 12.5"/><path d="M3.5 20.5c4-1.6 7.5-1.6 11 0s5.5 1.2 6 .8"/>',
    // 10 断痕英魂
    '<path d="M7 3.5v5.2M7 12.2v8.3"/><path d="M12 4v3.4M12 11.4v3.2M12 18.2v1.8"/><path d="M17 3.5v7.8M17 15v5.5"/><path d="M4.5 10.2l3 1.2M14.5 9l4.5-1.4"/>',
    // 11 万灵归息
    '<path d="M3.5 15.5c4.5-6.5 9-8.5 17-8.5-3 3-4.5 5.2-4.5 7.5 0 1.6 1.3 2.8 3 3-4.8 1.2-9.8-.3-15.5-2Z"/><path d="M5 18c4.2-.5 7.2-2.2 9.5-5"/>'
  ];

  var CHAPTERS = [
    {
      id: 'void', num: '序', title: '太虚', en: 'THE VOID', subtitle: '天地未生，万象未显',
      verse: '天地未言，万物先鸣。',
      line: '在一切命名之前，只有一次尚未散开的静默。',
      interaction: '缓缓下滚，光自虚空中苏醒',
      params: mix({
        colA: [0.022, 0.043, 0.078], colB: [0.062, 0.103, 0.145],
        accent: [0.84, 0.87, 0.86], stars: 0.72, nebula: 0.50,
        fog: 0.18, glow: 0.30, exposure: 0.92
      })
    },
    {
      id: 'taiyi', num: '01', title: '东皇太一', en: 'THE SUPREME ONE', subtitle: '初始共鸣',
      verse: '吉日兮辰良，穆将愉兮上皇。',
      line: '一念既起，无序的光点开始遵循某种古老的秩序。',
      interaction: '滚动聚气 · 鼠标扰动星轨',
      params: mix({
        colA: [0.028, 0.052, 0.095], colB: [0.105, 0.155, 0.215],
        accent: [0.86, 0.86, 0.80], stars: 0.95, nebula: 0.68,
        orbit: 0.95, tracks: 0.45, glow: 0.62, exposure: 1.02
      })
    },
    {
      id: 'yunzhongjun', num: '02', title: '云中君', en: 'CLOUD SOVEREIGN', subtitle: '云气流变',
      verse: '灵连蜷兮既留，烂昭昭兮未央。',
      line: '气聚为云，光自缝隙落下，远山在白雾里半隐半现。',
      interaction: '移动鼠标，牵引云气与气流',
      params: mix({
        colA: [0.085, 0.125, 0.145], colB: [0.40, 0.47, 0.48],
        accent: [0.85, 0.89, 0.86], stars: 0.12, nebula: 0.86,
        fog: 0.95, mountain: 0.45, glow: 0.68, exposure: 1.08
      })
    },
    {
      id: 'dasiming', num: '03', title: '大司命', en: 'GRAND RULER OF FATE', subtitle: '阴阳命轨',
      verse: '壹阴兮壹阳，众莫知兮余所为。',
      line: '两道光在深蓝里分岔，一条走向生，一条走向不可知。',
      interaction: '靠近光轨，命运随之偏移',
      params: mix({
        colA: [0.024, 0.045, 0.092], colB: [0.078, 0.128, 0.185],
        accent: [0.78, 0.84, 0.88], stars: 0.55, nebula: 0.42,
        tracks: 1.0, split: 0.85, glow: 0.52, exposure: 0.96
      })
    },
    {
      id: 'shaosiming', num: '04', title: '少司命', en: 'RULER OF LIFE', subtitle: '兰生之息',
      verse: '悲莫悲兮生别离，乐莫乐兮新相知。',
      line: '幽兰自根须生出，每一次触碰，都是一次新的相知。',
      interaction: '触碰画面，唤醒生长',
      params: mix({
        colA: [0.045, 0.078, 0.072], colB: [0.145, 0.215, 0.186],
        accent: [0.78, 0.84, 0.68], stars: 0.20, nebula: 0.48,
        fog: 0.52, grow: 1.0, glow: 0.48, exposure: 1.0
      })
    },
    {
      id: 'dongjun', num: '05', title: '东君', en: 'THE SUN GOD', subtitle: '日曜天穹',
      verse: '暾将出兮东方，照吾槛兮扶桑。',
      line: '日轮越过云海，悬浮的山川第一次被完整的光照亮。',
      interaction: '滚动升起日轮 · 鼠标偏转天光',
      params: mix({
        colA: [0.105, 0.140, 0.162], colB: [0.42, 0.45, 0.43],
        accent: [0.96, 0.86, 0.66], stars: 0.08, nebula: 0.62,
        fog: 0.62, sun: 1.0, sunY: 0.12, mountain: 0.72,
        glow: 0.70, exposure: 1.02
      })
    },
    {
      id: 'xiangjun', num: '06', title: '湘君', en: 'LORD OF THE XIANG', subtitle: '远水寻踪',
      verse: '望夫君兮未来，吹参差兮谁思！',
      line: '一水无尽，孤舟停在月光中央，等待一个不会抵达的回声。',
      interaction: '划过水面，泛起连续涟漪',
      params: mix({
        colA: [0.036, 0.062, 0.088], colB: [0.145, 0.205, 0.235],
        accent: [0.86, 0.89, 0.88], stars: 0.38, nebula: 0.34,
        fog: 0.42, water: 0.92, mountain: 0.32, sun: 0.22,
        sunY: 0.34, glow: 0.52, exposure: 0.98
      })
    },
    {
      id: 'xiangfuren', num: '07', title: '湘夫人', en: 'LADY OF THE XIANG', subtitle: '洞庭秋声',
      verse: '袅袅兮秋风，洞庭波兮木叶下。',
      line: '秋风掠过两岸，两片水域短暂地合拢，又各自退去。',
      interaction: '左右拖动，使两岸水域短暂相融',
      params: mix({
        colA: [0.055, 0.078, 0.098], colB: [0.21, 0.27, 0.30],
        accent: [0.83, 0.86, 0.88], stars: 0.16, nebula: 0.38,
        fog: 0.58, water: 0.92, mountain: 0.26, rain: 0.45,
        split: 0.95, glow: 0.46, exposure: 1.0
      })
    },
    {
      id: 'hebo', num: '08', title: '河伯', en: 'RIVER GOD', subtitle: '沧溟深流',
      verse: '登昆仑兮四望，心飞扬兮浩荡。',
      line: '向下，再向下，江河在深处卷成一座通向星空的漩涡。',
      interaction: '鼠标牵引漩涡 · 滚动控制下潜',
      params: mix({
        colA: [0.018, 0.055, 0.074], colB: [0.065, 0.16, 0.19],
        accent: [0.70, 0.86, 0.86], stars: 0.30, nebula: 0.55,
        vortex: 1.0, water: 0.45, fog: 0.48, glow: 0.55,
        exposure: 0.94
      })
    },
    {
      id: 'shangui', num: '09', title: '山鬼', en: 'MOUNTAIN SPIRIT', subtitle: '幽谷寻灵',
      verse: '表独立兮山之上，云容容兮而在下。',
      line: '雾被拨开的一瞬，远山深处似有一个未曾转身的轮廓。',
      interaction: '移动拨开山雾 · 悬停显影',
      params: mix({
        colA: [0.032, 0.058, 0.052], colB: [0.115, 0.165, 0.140],
        accent: [0.76, 0.83, 0.74], stars: 0.14, nebula: 0.46,
        fog: 0.92, mountain: 1.0, grow: 0.35, rain: 0.25,
        glow: 0.40, exposure: 0.96
      })
    },
    {
      id: 'guoshang', num: '10', title: '国殇', en: 'FOR THE FALLEN', subtitle: '断痕英魂',
      verse: '身既死兮神以灵，魂魄毅兮为鬼雄。',
      line: '连续的光轨在此断裂。粒子凝住，而铭文仍在火光里显形。',
      interaction: '点击残存铭文，使字迹渐显',
      params: mix({
        colA: [0.028, 0.024, 0.026], colB: [0.115, 0.068, 0.062],
        accent: [0.72, 0.34, 0.27], stars: 0.10, nebula: 0.54,
        fog: 0.62, tracks: 0.55, fracture: 1.0, mountain: 0.35,
        glow: 0.42, exposure: 0.86
      })
    },
    {
      id: 'lihun', num: '11', title: '礼魂', en: 'RITES OF RETURN', subtitle: '万灵归息',
      verse: '春兰兮秋菊，长无绝兮终古。',
      line: '云、水、山、光与草木汇作一道凤鸟光迹，缓缓散入太虚。',
      interaction: '最后一次滚动或点击，触发归寂',
      params: mix({
        colA: [0.046, 0.062, 0.078], colB: [0.28, 0.32, 0.32],
        accent: [0.92, 0.90, 0.82], stars: 0.55, nebula: 0.52,
        fog: 0.46, phoenix: 1.0, glow: 0.72, exposure: 1.0
      })
    },
    {
      id: 'silence', num: '终', title: '归寂', en: 'THE RETURN', subtitle: '天地无声，万灵有歌',
      verse: '天地无声，万灵有歌。',
      line: '万象归于寂静，而回响仍在延续。',
      interaction: '叙事闭环 · 可重新入玄境',
      params: mix({
        colA: [0.022, 0.043, 0.078], colB: [0.062, 0.103, 0.145],
        accent: [0.84, 0.87, 0.86], stars: 0.68, nebula: 0.44,
        fog: 0.16, glow: 0.28, exposure: 0.90
      })
    }
  ];

  JG.BASE = BASE;
  JG.SIGILS = SIGILS;
  JG.CHAPTERS = CHAPTERS;
  JG.COLORS = {
    abyss: '#080F19',
    deep: '#17242D',
    mist: '#A7B6B4',
    jade: '#D9D9CF',
    vermilion: '#A74B3B',
    gold: '#A38C65',
    orchid: '#657D70'
  };
})(window);
