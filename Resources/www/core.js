/* 单词像素岛 v3 — 核心逻辑：状态持久化、SRS、词库队列、商店/角色/武器/技能、词灵伙伴、成就、题目生成、剧情与考试配置
 * 纯逻辑，不直接操作 DOM。
 */
(function () {
  'use strict';
  const W = window.WORDS;
  const DAY = 86400000;
  const STORAGE_KEY = 'pixel-word-isle-v3';

  /* ---------------- 基础工具 ---------------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  function dateStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function addDays(dateStrValue, n) { const p = dateStrValue.split('-').map(Number); const d = new Date(p[0], p[1] - 1, p[2]); d.setDate(d.getDate() + n); return dateStr(d); }
  function fmtTime(ms) { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ':' + pad2(t % 60); }
  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ---------------- SRS ---------------- */
  const SRS = {
    intervals: { 1: 10 * 60000, 2: DAY, 3: 3 * DAY, 4: 7 * DAY, 5: 15 * DAY },
    masterDue: 60 * DAY,
    names: { 0: '新词', 1: '学习中', 2: '1 天', 3: '3 天', 4: '7 天', 5: '15 天', 6: '已掌握' },
    short: { 0: '新词', 1: '10 分钟', 2: '1 天', 3: '3 天', 4: '7 天', 5: '15 天', 6: '已掌握' }
  };

  /* ---------------- 角色 / 武器 / 技能道具 / 词灵伙伴 ---------------- */
  const CHARS = [
    { id: 'char_mage', name: '麻薯法师', en: 'MOCHI MAGE', icon: 'hero', price: 0, color: '#6c5ce7', hp: 100, atk: 10, crit: 5, shield: 0,
      battle: '连击 ≥ 3 时伤害 +15%', exam: '每答对 +1 分', examAdd: 1, comboDamage: { min: 3, mul: 1.15 } },
    { id: 'char_warrior', name: '铁盾战士', en: 'BRAM WARRIOR', icon: 'warrior', price: 320, color: '#ff9f45', hp: 140, atk: 8, crit: 0, shield: 25,
      battle: '开局 25 护盾，受到伤害 -20%', exam: '生命上限 +1 颗心（4 心）', extraHeart: 1, dmgTaken: 0.8 },
    { id: 'char_ranger', name: '疾风游侠', en: 'PIP RANGER', icon: 'ranger', price: 480, unlockBank: 'primary', color: '#5ee6c8', hp: 95, atk: 12, crit: 15, shield: 0,
      battle: '3 秒内答对伤害 +30%', exam: '4 秒内答对额外 +3 分', fastBonus: 3, fastDamage: { ms: 3000, mul: 1.3 } },
    { id: 'char_scholar', name: '博学学者', en: 'ELLA SCHOLAR', icon: 'scholar', price: 640, unlockBank: 'ielts', color: '#ffd166', hp: 90, atk: 9, crit: 5, shield: 0,
      battle: '听音/拼写题伤害 +40%，答对 +1 金币', exam: '听音与拼写题额外 +2 分', listenBonus: 2, hitCoins: 1, typeDamage: { types: ['listen', 'spell', 'formWrite', 'form'], mul: 1.4 } },
    { id: 'char_dawn', name: '晨光学徒', en: 'DAWN APPRENTICE', icon: 'dawn', price: 0, unlockGradBank: 'primary', color: '#7bd88f', hp: 105, atk: 11, crit: 8, shield: 10,
      battle: '开局 10 护盾，连击 ≥ 2 时伤害 +20%', exam: '每答对 +1 分，每答对 1 题 +1 金币', examAdd: 1, hitCoins: 1, comboDamage: { min: 2, mul: 1.2 },
      desc: '晨光草原上的勤奋学徒，起早贪黑背单词。' },
    { id: 'char_lime', name: '青柠剑客', en: 'LIME SWORDSMAN', icon: 'lime', price: 0, unlockGradBank: 'junior', color: '#5ee6c8', hp: 115, atk: 12, crit: 10, shield: 0,
      battle: '2.5 秒内答对伤害 +25%', exam: '4 秒内答对额外 +3 分，考试时间 +20 秒', fastBonus: 3, fastDamage: { ms: 2500, mul: 1.25 }, examTimeBonusMs: 20000,
      desc: '青柠校园的剑术新星，出招又快又准。' },
    { id: 'char_dusk', name: '晚霞射手', en: 'DUSK ARCHER', icon: 'dusk', price: 0, unlockGradBank: 'senior', color: '#ff9f45', hp: 100, atk: 13, crit: 12, shield: 0,
      battle: '听音/完形/拼写题伤害 +35%，答对 +1 金币', exam: '听音/拼写/完形题额外 +2 分，每答对 +1 分', listenBonus: 2, examAdd: 1, hitCoins: 1, typeDamage: { types: ['listen', 'cloze', 'spell', 'formWrite', 'form'], mul: 1.35 },
      desc: '落日海岸的神射手，擅长抓住一瞬的答案。' },
    { id: 'char_neon', name: '霓虹术士', en: 'NEON WIZARD', icon: 'neon', price: 0, unlockGradBank: 'cet', color: '#b6a5ff', hp: 100, atk: 11, crit: 8, shield: 0,
      battle: '连击 ≥ 4 时伤害 +35%', exam: '4 秒内答对额外 +4 分', fastBonus: 4, comboDamage: { min: 4, mul: 1.35 },
      desc: '霓虹港湾的术士，把连击化作彩色魔法。' },
    { id: 'char_starlet', name: '星辉贤者', en: 'STARLET SAGE', icon: 'starlet', price: 0, unlockGradBank: 'ielts', color: '#ffd166', hp: 100, atk: 11, crit: 10, shield: 0,
      battle: '答对 +2 金币，听音/拼写题伤害 +30%', exam: '每答对 +2 分，听音/拼写题额外 +2 分', hitCoins: 2, examAdd: 2, listenBonus: 2, typeDamage: { types: ['listen', 'spell', 'formWrite', 'form'], mul: 1.3 },
      desc: '星辉书塔的贤者，出口成章，过目不忘。' },
    { id: 'char_aurora', name: '极光龙骑', en: 'AURORA RIDER', icon: 'aurora', price: 0, unlockGradBank: 'toefl', color: '#5ec8e8', hp: 130, atk: 13, crit: 12, shield: 15,
      battle: '开局 15 护盾，受伤 -25%，连击 ≥ 3 时伤害 +25%', exam: '生命上限 +1 颗心，每答对 +2 分', examAdd: 2, extraHeart: 1, dmgTaken: 0.75, comboDamage: { min: 3, mul: 1.25 },
      desc: '极光冰原的龙骑士，词库结业的最高荣誉。' }
  ];
  const WEAPONS = [
    { id: 'wep_star', name: '星辉短杖', en: 'STAR STAFF', price: 0, atk: 0, crit: 0, charge: 1.0, examAdd: 0, desc: '朴素可靠的初始法杖。' },
    { id: 'wep_mint', name: '薄荷长杖', en: 'MINT STAFF', price: 150, atk: 3, crit: 5, charge: 1.1, examAdd: 2, desc: '连击 ≥ 5 时伤害 +10%。' },
    { id: 'wep_flame', name: '烈焰魔剑', en: 'FLAME BLADE', price: 300, atk: 6, crit: 20, charge: 1.0, examAdd: 3, critMult: 1.7, desc: '暴击率 +20%，暴击伤害 1.7×。' },
    { id: 'wep_thunder', name: '雷霆战锤', en: 'THUNDER HAMMER', price: 460, atk: 9, crit: 10, charge: 0.8, examAdd: 5, thunder: true, desc: '每 3 次答对触发落雷，额外 60% 伤害。' },
    { id: 'wep_crystal', name: '晶石法杖', en: 'CRYSTAL WAND', price: 620, atk: 7, crit: 15, charge: 1.2, examAdd: 4, ultBoost: 1.3, ultHeal: 8, desc: '必杀伤害 +30%，必杀后回复 8 生命。' },
    { id: 'wep_dragon', name: '龙牙巨剑', en: 'DRAGON FANG', price: 800, unlockBank: 'toefl', atk: 12, crit: 25, charge: 0.95, examAdd: 6, critMult: 1.8, dragonWard: true, desc: '每场首次答错减伤 60%，暴击伤害 1.8×。' }
  ];
  const ITEM_TABS = [
    { id: 'consumable', name: '消耗品' }, { id: 'permanent', name: '永久技能' }
  ];
  const ITEMS = [
    { id: 'hint', kind: 'consumable', name: '排除器', icon: 'target', price: 25, desc: '战斗/考试中手动使用：选择题排除 2 个错误项，拼写题揭示下一位字母。' },
    { id: 'freeze', kind: 'consumable', name: '时停沙漏', icon: 'clock', price: 30, desc: '战斗中手动使用：冻结敌人倒计时 8 秒；考试中暂停总倒计时 8 秒。' },
    { id: 'shield', kind: 'consumable', name: '护盾药水', icon: 'shield', price: 40, desc: '下一场战斗/考试自动使用：开局获得 25 护盾，抵挡一次扣血。' },
    { id: 'revive', kind: 'consumable', name: '复活羽毛', icon: 'heart', price: 80, desc: '下一场战斗/考试自动使用：生命归零时以 50% 生命复活一次。' },
    { id: 'double', kind: 'consumable', name: '双倍金币卡', icon: 'coin', price: 60, desc: '下一场战斗/考试自动使用：结算金币 ×2。' },
    { id: 'comboCharm', kind: 'permanent', name: '连击护符', icon: 'fire', price: 480, unlockBank: 'senior', desc: '永久：答错时保留 50% 连击（向下取整）。' },
    { id: 'autoVoice', kind: 'permanent', name: '自动发音', icon: 'speaker', price: 200, desc: '永久：每道新题自动朗读单词（听音题除外，已自动朗读）。' },
    { id: 'exampleHint', kind: 'permanent', name: '例句锦囊', icon: 'book', price: 240, desc: '永久：答题时显示例句中文提示，帮助语境判断。' }
  ];
  const COMPANIONS = [
    { id: 'sprout', name: '芽芽', en: 'SPROUT', kind: 'slime', need: 3, passive: '学习类答对额外 +1 金币', desc: '掌握 3 个单词后从词灵蛋中孵化。' },
    { id: 'wisp', name: '露露', en: 'WISP', kind: 'ghost', need: 8, passive: '考试每答对一题额外 +1 分', desc: '掌握 8 个单词后孵化。' },
    { id: 'shroom', name: '琪琪', en: 'SHROOM', kind: 'mushroom', need: 15, passive: '战斗/考试开局获得 12 护盾', desc: '掌握 15 个单词后孵化。' },
    { id: 'rocky', name: '阿岩', en: 'ROCKY', kind: 'golem', need: 25, passive: '答错时保留 35% 连击', desc: '掌握 25 个单词后孵化。' },
    { id: 'goldie', name: '小星', en: 'GOLDIE', kind: 'slimeGold', need: 40, passive: '所有金币收益 +15%', desc: '掌握 40 个单词后孵化。' },
    { id: 'king', name: '词灵王', en: 'SPIRIT KING', kind: 'boss', need: 60, passive: '所有金币收益 +10%，考试每答对 +1 分', desc: '掌握 60 个单词后孵化。' }
  ];
  const ACHIEVEMENTS = [
    { id: 'first_master', name: '初露锋芒', desc: '掌握第 1 个单词', test: (st) => masteredTotal(st) >= 1 },
    { id: 'master_10', name: '小小词霸', desc: '掌握 10 个单词', test: (st) => masteredTotal(st) >= 10 },
    { id: 'master_50', name: '词汇达人', desc: '掌握 50 个单词', test: (st) => masteredTotal(st) >= 50 },
    { id: 'streak_3', name: '三日不辍', desc: '连续打卡 3 天', test: (st) => st.streak.best >= 3 },
    { id: 'streak_7', name: '七日之约', desc: '连续打卡 7 天', test: (st) => st.streak.best >= 7 },
    { id: 'exam_s', name: '满分学者', desc: '任意试卷获得 S 评级', test: (st) => (st.exam.history || []).some((h) => h.grade === 'S') },
    { id: 'boss_slayer', name: '屠龙勇士', desc: '击败任意章节 Boss', test: (st) => Object.values(st.chapters || {}).some((c) => c.cleared) },
    { id: 'boss_rush', name: '连战连胜', desc: '通关 Boss 连战', test: (st) => st.battle.bossRushClears >= 1 },
    { id: 'collector', name: '收服大师', desc: '收服 5 只错词小怪兽', test: (st) => Object.keys(st.codex.captured || {}).length >= 5 },
    { id: 'companion', name: '词灵伙伴', desc: '孵化第一只词灵伙伴', test: (st) => (st.codex.companions || []).length >= 1 },
    { id: 'rich', name: '小富翁', desc: '累计获得 1000 金币', test: (st) => st.totalCoins >= 1000 },
    { id: 'perfect', name: '全对传说', desc: '任意试卷 100% 正确', test: (st) => (st.exam.history || []).some((h) => h.accuracy >= 1 && h.total >= 10) },
    { id: 'graduate', name: '词库毕业生', desc: '完整学完并掌握任意一个词库（结业）', test: (st) => Object.keys(st.flags || {}).some((k) => k.startsWith('grad_') && st.flags[k]) }
  ];

  /* ---------------- 剧情（六大区域） ---------------- */
  const STORIES = {
    primary: {
      region: '晨光草原', color: '#7bd88f', npc: { name: '小芽', kind: 'slime' }, bossName: '贪睡词灵王', bossKind: 'boss',
      intro: [
        ['npc', '欢迎来到词汇大陆的「晨光草原」！我是你的向导小芽。'],
        ['hero', '你好小芽！我想把英语单词学扎实。'],
        ['npc', '先认识今天的单词朋友吧。记住它们，它们就会成为你的力量！'],
        ['npc', '前面有调皮的词灵在捣乱，用刚学的单词击退它们吧！']
      ],
      preBattle: [['npc', '小心！错词小怪兽闻到生词的味道跑出来了！'], ['hero', '别担心，看我用单词魔法把它们打回去！']],
      bossIntro: [['boss', '哼！想通过晨光草原？先过我这关！'], ['hero', '小芽，看我的！']],
      bossWin: [['boss', '呜哇……你的单词记得真牢，我认输啦！'], ['npc', '太棒了！晨光草原恢复了往日的宁静。']],
      clear: [['npc', '这是给你的奖励！继续加油，下一片区域在等你哦。']],
      reward: '解锁角色「疾风游侠」', fragment: '晨光碎片：草原上的第一缕阳光'
    },
    junior: {
      region: '青柠学园', color: '#5ee6c8', npc: { name: '露露', kind: 'ghost' }, bossName: '打盹校长灵', bossKind: 'boss',
      intro: [
        ['npc', '嘘——这里是青柠学园，我是图书管理员露露。'],
        ['hero', '学园里怎么一个人都没有？'],
        ['npc', '大家的单词都被「打盹校长灵」偷走啦！我们先学会今天的词，再去把知识夺回来。'],
        ['npc', '每答对一个词，就能让校园亮起一盏灯。']
      ],
      preBattle: [['npc', '走廊里有错词小怪兽在游荡，用刚学的单词对付它们！']],
      bossIntro: [['boss', '谁在打扰我睡觉？哦，是来还单词的吗？'], ['hero', '把大家的单词还回来！']],
      bossWin: [['boss', '好吧好吧，单词都还给你们……我继续睡……'], ['npc', '学园的铃声又响起来了！']],
      clear: [['npc', '校徽送给你！你已经是青柠学园的荣誉学员啦。']],
      reward: '解锁武器「薄荷长杖」', fragment: '学园碎片：午后的阳光黑板'
    },
    senior: {
      region: '落日海岸', color: '#ffd166', npc: { name: '琪琪', kind: 'mushroom' }, bossName: '潮汐词灵将军', bossKind: 'boss',
      intro: [
        ['npc', '潮水快涨上来啦！我是灯塔看守琪琪。'],
        ['hero', '这里的海风里有好多陌生的单词。'],
        ['npc', '把它们装进脑袋，就能点亮灯塔，指引迷路的船。'],
        ['npc', '准备好了吗？先学今天的词，再去海边巡逻！']
      ],
      preBattle: [['npc', '沙滩上有错词小怪兽在捣乱，出发！']],
      bossIntro: [['boss', '灯塔的光，今天归我了！'], ['hero', '有我在，灯塔不会灭！']],
      bossWin: [['boss', '这光芒……比我的潮水还耀眼。'], ['npc', '灯塔重新亮起来了，谢谢你！']],
      clear: [['npc', '送你一枚灯塔徽章，愿你的词汇之路永远有光。']],
      reward: '解锁永久技能「连击护符」', fragment: '海岸碎片：灯塔守夜人的航海图'
    },
    cet: {
      region: '霓虹港湾', color: '#5ec8e8', npc: { name: '阿岩', kind: 'golem' }, bossName: '加班词灵主管', bossKind: 'boss',
      intro: [
        ['npc', '欢迎来到霓虹港湾，这里最缺的就是——靠谱的词汇量。'],
        ['hero', '听说这里的四六级词灵很凶？'],
        ['npc', '别慌，先学今天的词，等会儿用它们去谈判！'],
        ['npc', '记住：每一个词，都是你明天简历上的亮点。']
      ],
      preBattle: [['npc', '会议室里窜出几只错词小怪兽，拿下它们！']],
      bossIntro: [['boss', '这份报告里的生词，你全认识吗？'], ['hero', '放马过来！']],
      bossWin: [['boss', '不错不错，这份 offer 归你了。'], ['npc', '霓虹港湾的灯牌都为你亮起了！']],
      clear: [['npc', '工牌收好，大学生！下一站是更远的书塔。']],
      reward: '解锁角色「铁盾战士」', fragment: '港湾碎片：午夜便利店的灯光'
    },
    ielts: {
      region: '星辉书塔', color: '#a29bfe', npc: { name: '小星', kind: 'slimeGold' }, bossName: '雅思守塔人', bossKind: 'boss',
      intro: [
        ['npc', '这里是星辉书塔，每一层都藏着一个学术话题。'],
        ['hero', '环境、教育、城市化……这些词看起来好正式。'],
        ['npc', '把词放进句子里，它们就活起来了。先学今天的词吧！'],
        ['npc', '塔顶的守塔人只认真正理解词义的人。']
      ],
      preBattle: [['npc', '书页里跳出了错词小怪兽，别让它们撕坏笔记！']],
      bossIntro: [['boss', '请用你自己的话解释：什么是可持续发展？'], ['hero', '用单词和行动回答你！']],
      bossWin: [['boss', '很好，你通过了学术的考验。'], ['npc', '书塔的星光为你亮起！']],
      clear: [['npc', '星辉羽毛笔送给你，愿你的表达清晰又有力。']],
      reward: '解锁角色「博学学者」', fragment: '书塔碎片：写满批注的旧论文'
    },
    toefl: {
      region: '极光冰原', color: '#ff8fab', npc: { name: '极光向导·阿雪', kind: 'ghost' }, bossName: '冰原来客·陨星兽', bossKind: 'boss',
      intro: [
        ['npc', '欢迎来到极光冰原，这里的每一个词都来自实验室和远古地层。'],
        ['hero', '生物、地质、天文……听起来像一场大冒险。'],
        ['npc', '没错！先学今天的词，它们是你穿过暴风雪的装备。'],
        ['npc', '远处有陨星兽的吼声，做好准备！']
      ],
      preBattle: [['npc', '雪地里钻出几只错词小怪兽，小心它们的突袭！']],
      bossIntro: [['boss', '渺小的旅人，你能读懂自然的语言吗？'], ['hero', '让我用单词回答你！']],
      bossWin: [['boss', '你的求知欲让我想起了远古的星光……'], ['npc', '极光洒满冰原，我们成功了！']],
      clear: [['npc', '极光徽章属于你，词汇大陆的最后一站也被你点亮了！']],
      reward: '解锁武器「龙牙巨剑」', fragment: '冰原碎片：极光下的化石'
    }
  };

  /* ---------------- 考试配置 ---------------- */
  const DIFFICULTY = {
    easy: { id: 'easy', name: '轻松', desc: '时间充裕 · 题型基础', timeMul: 1.2, hpMul: 0.85, atkMul: 0.8, weights: { en2zh: 28, zh2en: 22, listen: 20, cloze: 14, spell: 8, form: 6, formWrite: 2 } },
    standard: { id: 'standard', name: '标准', desc: '均衡节奏 · 全题型', timeMul: 1.0, hpMul: 1.0, atkMul: 1.0, weights: { en2zh: 18, zh2en: 18, listen: 18, cloze: 18, spell: 13, form: 9, formWrite: 6 } },
    hard: { id: 'hard', name: '挑战', desc: '时间紧张 · 语境与拼写', timeMul: 0.8, hpMul: 1.2, atkMul: 1.25, weights: { en2zh: 11, zh2en: 11, listen: 18, cloze: 21, spell: 17, form: 11, formWrite: 11 } }
  };
  const EXAM_MODES = [
    { id: 'full', name: '综合试卷', en: 'FULL EXAM', icon: 'note', desc: '混合五类题型，限时通关', base: { n: 22, timeMs: 360000, hearts: 3 } },
    { id: 'sprint', name: '限时冲刺', en: 'TIME SPRINT', icon: 'bolt', desc: '15 题 · 90 秒 · 答错扣时', base: { n: 15, timeMs: 90000, hearts: 0, penaltyMs: 3000 } },
    { id: 'listen', name: '听力挑战', en: 'LISTENING', icon: 'speaker', desc: '全靠离线发音辨词', base: { n: 10, timeMs: 150000, hearts: 3, all: 'listen' } },
    { id: 'spell', name: '拼写挑战', en: 'SPELLING', icon: 'pencil', desc: '首字母拼写 · 键盘/字母块', base: { n: 10, timeMs: 180000, hearts: 3, all: 'spell' } },
    { id: 'bossRush', name: 'Boss 连战', en: 'BOSS RUSH', icon: 'sword', desc: '连挑 3 只 Boss，装备生效', base: { battle: 'bossRush' } },
    { id: 'endless', name: '无尽生存', en: 'ENDLESS', icon: 'shield', desc: '60 秒词灵狂潮，刷金币', base: { battle: 'endless', timeMs: 60000 } }
  ];
  function examConfig(mode, difficulty) {
    const m = EXAM_MODES.find((x) => x.id === mode) || EXAM_MODES[0];
    const d = DIFFICULTY[difficulty] || DIFFICULTY.standard;
    const b = m.base;
    const cfg = Object.assign({ mode: m.id, diff: d.id }, b);
    cfg.n = b.n ? (d.id === 'hard' && b.n >= 20 ? b.n + 4 : d.id === 'easy' && b.n >= 20 ? b.n - 2 : b.n) : b.n;
    cfg.timeMs = b.timeMs ? Math.round(b.timeMs * d.timeMul) : b.timeMs;
    return cfg;
  }

  /* ---------------- 默认状态 & 存取 ---------------- */
  function defaultState() {
    return {
      version: 3,
      createdAt: Date.now(),
      settings: { bank: 'primary', difficulty: 'standard', theme: 'light', examAccuracyGoal: 80, memoryIntroOff: false, dailyNew: 10, dailyReview: 15, accuracyGoal: 80, streakGoal: 7, clearsGoal: 1,
        audio: { voiceOn: true, sfxOn: true, bgmOn: true, voiceVol: 0.95, sfxVol: 0.7, bgmVol: 0.4 } },
      coins: 0, totalCoins: 0,
      words: {},
      wrongOrder: [],
      today: { date: '', new: 0, review: 0, correct: 0, attempts: 0, clears: 0, claim: false },
      days: {}, plans: {}, checkinDays: 0,
      streak: { current: 0, best: 0, last: '' },
      chapters: {},
      owned: ['char_mage', 'wep_star'],
      equipped: { char: 'char_mage', weapon: 'wep_star', companion: null },
      items: { hint: 0, freeze: 0, shield: 0, revive: 0, double: 0 },
      permanents: { comboCharm: false, autoVoice: false, exampleHint: false },
      battle: { bossRushClears: 0, bestEndless: 0, bestBossRush: 0 },
      exam: { history: [], best: {} },
      codex: { captured: {}, companions: [] },
      achievements: [],
      flags: {},
      stats: { answers: 0, correct: 0, sessions: 0 }
    };
  }
  function mergeDeep(base, extra) {
    if (!extra || typeof extra !== 'object') return base;
    for (const k of Object.keys(extra)) {
      if (Array.isArray(extra[k])) base[k] = extra[k];
      else if (extra[k] && typeof extra[k] === 'object' && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) mergeDeep(base[k], extra[k]);
      else if (extra[k] !== undefined) base[k] = extra[k];
    }
    return base;
  }
  let state = null;
  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.version === 3) mergeDeep(base, data);
      }
    } catch (_) {}
    state = base;
    ensureToday(state);
    return state;
  }
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} }
  function getState() { return state; }
  function replaceState(next) { state = next; ensureToday(state); saveState(); }

  /* ---------------- 词条/词库查询 ---------------- */
  const entryOf = (id) => W.entryById(id);
  const clozeOf = (e) => W.clozeOf(e);
  const bankOf = (id) => W.bankById[id] || W.banks[0];
  function wordOf(st, id) {
    return st.words[id] || { stage: 0, dueAt: 0, learnedAt: 0, lastAt: 0, wrong: false, wrongCount: 0, rightStreak: 0, seen: 0, lapses: 0, captured: false, masteredAt: 0 };
  }
  function ensureWord(st, id) {
    if (!st.words[id]) st.words[id] = { stage: 0, dueAt: 0, learnedAt: 0, lastAt: 0, wrong: false, wrongCount: 0, rightStreak: 0, seen: 0, lapses: 0, captured: false, masteredAt: 0 };
    return st.words[id];
  }
  function masteredTotal(st) { return Object.values(st.words).filter((w) => w.stage === 6).length; }
  function bankStats(st, bankId) {
    let learned = 0, mastered = 0, wrong = 0, due = 0;
    const now = Date.now();
    for (const e of W.pool(bankId)) {
      const w = st.words[e.id];
      if (!w) continue;
      if (w.stage > 0) learned++;
      if (w.stage === 6) mastered++;
      if (w.wrong) wrong++;
      if (w.stage >= 1 && w.stage <= 5 && w.dueAt <= now) due++;
    }
    const total = W.pool(bankId).length;
    return { total, learned, mastered, wrong, due, pct: total ? Math.round((mastered / total) * 100) : 0 };
  }
  function newQueue(st, bankId) {
    const need = Math.max(0, dailyNewTarget(st) - st.today.new);
    return W.pool(bankId).filter((e) => wordOf(st, e.id).stage === 0).slice(0, need);
  }
  function unseenCount(st, bankId) { return W.pool(bankId).filter((e) => wordOf(st, e.id).stage === 0).length; }
  function dueWords(st, bankId) {
    const now = Date.now();
    return W.pool(bankId).filter((e) => { const w = st.words[e.id]; return w && w.stage >= 1 && w.stage <= 5 && w.dueAt <= now; }).sort((a, b) => wordOf(st, a.id).dueAt - wordOf(st, b.id).dueAt);
  }
  function duePreview(st, bankId, daysAhead) {
    const now = Date.now(); const end = now + daysAhead * DAY;
    return W.pool(bankId).filter((e) => { const w = st.words[e.id]; return w && w.stage >= 1 && w.stage <= 5 && w.dueAt <= end; }).length;
  }
  function wrongWords(st, bankId) {
    const out = [];
    for (const id of st.wrongOrder) {
      const w = st.words[id]; const e = W.entryById(id);
      if (w && w.wrong && e && (!bankId || e.bank === bankId)) out.push(e);
    }
    return out;
  }
  function allWrongWords(st, bankId) {
    const ids = Object.keys(st.words).filter((id) => st.words[id].wrong && W.entryById(id) && (!bankId || W.entryById(id).bank === bankId));
    ids.sort((a, b) => (st.words[b].lastAt || 0) - (st.words[a].lastAt || 0));
    return ids.map((id) => W.entryById(id));
  }
  function monsterKindFor(entry) {
    const kinds = ['slime', 'ghost', 'mushroom', 'golem'];
    return kinds[hashStr(entry.id + entry.en) % kinds.length];
  }

  /* ---------------- 日期 / 打卡 / 每日目标 ---------------- */
  function ensureToday(st) {
    const d = dateStr();
    if (st.today.date !== d) {
      st.today = { date: d, new: 0, review: 0, correct: 0, attempts: 0, clears: 0, claim: false };
      if (!st.days[d]) st.days[d] = { studied: false, new: 0, review: 0, correct: 0, attempts: 0, clears: 0, coins: 0 };
    }
    if (!st.days[d]) st.days[d] = { studied: false, new: 0, review: 0, correct: 0, attempts: 0, clears: 0, coins: 0 };
    // 清理 90 天前的日历
    const keys = Object.keys(st.days).sort();
    if (keys.length > 100) for (const k of keys.slice(0, keys.length - 90)) delete st.days[k];
    return st.today;
  }
  function touchStudy(st) {
    ensureToday(st);
    const d = dateStr();
    const today = st.today;
    if (st.streak.last !== d) {
      st.streak.current = st.streak.last === addDays(d, -1) ? (st.streak.current || 0) + 1 : 1;
      st.streak.last = d;
      st.streak.best = Math.max(st.streak.best || 0, st.streak.current);
    }
    st.days[d].studied = true;
    return today;
  }
  function dailyProgress(st) {
    ensureToday(st);
    const s = st.settings, t = st.today;
    const acc = t.attempts ? Math.round((t.correct / t.attempts) * 100) : 0;
    const newTarget = dailyNewTarget(st);
    const now = Date.now();
    const dueNow = W.pool(s.bank).filter((e) => { const w = st.words[e.id]; return w && w.stage >= 1 && w.stage <= 5 && w.dueAt <= now; }).length;
    const items = [
      { id: 'new', label: '新学单词', v: t.new, target: newTarget, unit: '词', ok: t.new >= newTarget },
      { id: 'review', label: '到期复习', v: t.review, target: t.review + dueNow, unit: '词', ok: dueNow === 0, sub: dueNow ? `还剩 ${dueNow} 词` : '已完成' }
    ];
    const allOk = items.every((x) => x.ok);
    return { items, allOk, claimed: t.claim, acc };
  }

  /* ---------------- 学习计划 / 动态每日分解 / 打卡 / 结业 ---------------- */
  function planOf(st, bankId, create) {
    let p = st.plans[bankId];
    const defDays = () => { let n = 0; try { n = W.bankCount ? W.bankCount(bankId) : 0; } catch (_) {} return Math.max(14, Math.min(730, Math.ceil((n || 140) / 12))); };
    if (!p && create) { const start = dateStr(); const d = defDays(); p = { days: d, start, end: addDays(start, d - 1), active: true, paused: false }; st.plans[bankId] = p; }
    if (!p) { const start = dateStr(); const d = defDays(); return { days: d, start, end: addDays(start, d - 1), active: false, paused: false }; }
    if (!p.end) p.end = addDays(p.start || dateStr(), Math.max(1, p.days || 14) - 1);
    return p;
  }
  function daysBetween(a, b) { const pa = a.split('-').map(Number), pb = b.split('-').map(Number); return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / DAY); }
  function planInfo(st, bankId) {
    const p = planOf(st, bankId, true);
    const unseen = W.pool(bankId).filter((e) => wordOf(st, e.id).stage === 0).length;
    const total = W.pool(bankId).length;
    const today = dateStr();
    const start = p.start || today;
    const end = p.end || addDays(start, Math.max(1, p.days || 14) - 1);
    const days = Math.max(1, daysBetween(start, end) + 1);
    const elapsed = Math.max(0, daysBetween(start, today));
    const expired = today > end;
    const from = today > start ? today : start;
    const daysLeft = expired ? 0 : Math.max(0, daysBetween(from, end) + 1);
    const remainingDays = Math.max(1, daysLeft);
    const need = unseen > 0 ? Math.ceil(unseen / remainingDays) : 0;
    const mastered = Object.keys(st.words).filter((id) => id.startsWith(bankId + '-') && st.words[id].stage === 6).length;
    return { plan: p, active: p.active && !p.paused, paused: !!p.paused, days, startDate: start, endDate: end, elapsed, daysLeft, remainingDays, unseen, total, mastered, need, expired, graduated: unseen === 0 && mastered === total && total > 0 };
  }
  function dailyNewTarget(st) { const pi = planInfo(st, st.settings.bank); return pi.active ? pi.need : (st.settings.dailyNew || 10); }
  function setPlan(st, bankId, patch) {
    const p = planOf(st, bankId, true);
    const today = dateStr();
    const copy = Object.assign({}, patch);
    let start = copy.start || p.start || today;
    let end = copy.end || p.end || addDays(start, Math.max(1, p.days || 14) - 1);
    const restart = !!copy.restart;
    if (copy.days) {
      const d = Math.max(1, Math.min(3650, Math.round(+copy.days || 14)));
      if (!copy.start) start = today;
      end = addDays(start, d - 1);
    }
    if (restart) { start = today; end = addDays(today, Math.max(1, p.days || 14) - 1); }
    if (copy.days || copy.start || copy.end || restart) {
      if (end < start) { const sw = start; start = end; end = sw; }
      p.start = start; p.end = end; p.days = Math.max(1, Math.min(3650, daysBetween(start, end) + 1));
      if (copy.active === undefined) p.active = true;
      if (copy.paused === undefined) p.paused = false;
    }
    if (copy.active !== undefined) p.active = !!copy.active;
    if (copy.paused !== undefined) p.paused = !!copy.paused;
    if (restart) { p.active = true; p.paused = false; }
    saveState();
    return planInfo(st, bankId);
  }
  function tryCheckin(st) {
    ensureToday(st);
    const d = dateStr(), day = st.days[d]; if (!day) return { checked: false, graduated: false };
    if (day.checkin) return { checked: false, graduated: false };
    const pi = planInfo(st, st.settings.bank);
    const activity = (st.today.new + st.today.review + st.today.clears + (st.today.attempts || 0));
    const met = pi.active ? (pi.unseen <= 0 ? activity > 0 : st.today.new >= pi.need) : activity > 0;
    if (!met) return { checked: false, graduated: false };
    day.checkin = true; st.checkinDays = (st.checkinDays || 0) + 1;
    const bonus = earn(st, 15);
    saveState();
    // 结业检测
    let graduated = false;
    const gradKey = 'grad_' + st.settings.bank;
    if (pi.graduated && !st.flags[gradKey]) { st.flags[gradKey] = true; graduated = true; earn(st, 100); saveState(); }
    return { checked: true, coins: bonus, graduated, pi };
  }
  /* ---------------- 金币 / 词灵伙伴 / 成就 ---------------- */
  function activeCompanion(st) {
    const id = st.equipped.companion;
    if (!id || !st.codex.companions.includes(id)) return null;
    return COMPANIONS.find((c) => c.id === id) || null;
  }
  function goldMult(st) {
    const c = activeCompanion(st);
    return c && c.id === 'goldie' ? 1.15 : c && c.id === 'king' ? 1.10 : 1;
  }
  function earn(st, base, opts) {
    opts = opts || {};
    let amount = Math.max(0, Math.round(base));
    if (!opts.raw) amount = Math.round(amount * goldMult(st));
    st.coins += amount;
    st.totalCoins += amount;
    ensureToday(st);
    const d = dateStr();
    if (st.days[d]) st.days[d].coins += amount;
    return amount;
  }
  function spend(st, amount) {
    if (st.coins < amount) return false;
    st.coins -= amount;
    return true;
  }
  function syncCompanions(st) {
    const hatched = [];
    const total = masteredTotal(st);
    for (const c of COMPANIONS) {
      if (total >= c.need && !st.codex.companions.includes(c.id)) {
        st.codex.companions.push(c.id);
        hatched.push(c);
        if (!st.equipped.companion) st.equipped.companion = c.id;
      }
    }
    return hatched;
  }
  function checkAchievements(st) {
    const newly = [];
    for (const a of ACHIEVEMENTS) {
      if (!st.achievements.includes(a.id)) {
        let ok = false;
        try { ok = !!a.test(st); } catch (_) {}
        if (ok) { st.achievements.push(a.id); newly.push(a); }
      }
    }
    if (newly.length) earn(st, newly.length * 10, { raw: true });
    return newly;
  }

  /* ---------------- 学习 / SRS 变更 ---------------- */
  function markWrongInternal(st, entry, selectedText) {
    const w = ensureWord(st, entry.id);
    const now = Date.now();
    w.wrong = true;
    w.wrongCount = (w.wrongCount || 0) + 1;
    w.rightStreak = 0;
    w.lastAt = now;
    w.seen = (w.seen || 0) + 1;
    if (!w.learnedAt) w.learnedAt = now;
    if (w.stage === 6) { w.stage = 5; w.dueAt = now + SRS.intervals[5]; w.masteredAt = 0; }
    else if (w.stage >= 2) { w.stage -= 1; w.dueAt = now + SRS.intervals[w.stage]; }
    else if (w.stage === 1) { w.dueAt = now + SRS.intervals[1]; }
    else { w.stage = 0; w.dueAt = 0; } // 新词在考试/战斗答错：仍算未学，但进入错词本
    w.captured = false;
    st.wrongOrder = [entry.id].concat(st.wrongOrder.filter((x) => x !== entry.id));
    return w;
  }
  // 学习卡自评：'know' | 'fuzzy' | 'unknown'
  function learnRate(entry, rating) {
    const st = state; const now = Date.now();
    const w = ensureWord(st, entry.id);
    if (w.stage === 0) w.learnedAt = now;
    w.seen = (w.seen || 0) + 1;
    w.lastAt = now;
    let base = 3;
    if (rating === 'know') { w.stage = 2; w.dueAt = now + SRS.intervals[2]; w.wrong = false; w.rightStreak = 0; base = 4; }
    else if (rating === 'fuzzy') { w.stage = 1; w.dueAt = now + SRS.intervals[1]; w.wrong = true; w.wrongCount = (w.wrongCount || 0) + 1; w.rightStreak = 0; base = 3;
      st.wrongOrder = [entry.id].concat(st.wrongOrder.filter((x) => x !== entry.id)); }
    else { w.stage = 1; w.dueAt = now + SRS.intervals[1]; w.wrong = true; w.wrongCount = (w.wrongCount || 0) + 1; w.rightStreak = 0; base = 2;
      st.wrongOrder = [entry.id].concat(st.wrongOrder.filter((x) => x !== entry.id)); }
    const comp = activeCompanion(st);
    if (comp && comp.id === 'sprout') base += 1;
    touchStudy(st);
    st.today.new += 1; st.days[dateStr()].new += 1;
    const coins = earn(st, base);
    return { coins, stage: w.stage, dueAt: w.dueAt };
  }
  // 答对：context = 'studyQuiz' | 'review' | 'wrongPractice' | 'story' | 'battle' | 'exam'
  function applyCorrect(entry, context) {
    const st = state; const now = Date.now();
    const w = ensureWord(st, entry.id);
    if (!w.learnedAt) w.learnedAt = now;
    w.lastAt = now; w.seen = (w.seen || 0) + 1;
    let base = 0, masteredNow = false, captured = false;
    if (context === 'studyQuiz') {
      if (w.stage < 2) { w.stage = 2; w.dueAt = now + SRS.intervals[2]; }
      base = 5;
    } else if (context === 'review') {
      if (w.stage >= 1 && w.stage <= 5) {
        if (w.stage === 5) { w.stage = 6; w.dueAt = now + SRS.masterDue; w.masteredAt = now; masteredNow = true; }
        else { w.stage += 1; w.dueAt = now + SRS.intervals[w.stage]; }
      } else if (w.stage === 0) { w.stage = 1; w.dueAt = now + SRS.intervals[1]; }
      base = 5 + (masteredNow ? 3 : 0);
      touchStudy(st); st.today.review += 1; st.days[dateStr()].review += 1;
    } else if (context === 'wrongPractice') {
      base = 3;
    } else if (context === 'story' || context === 'storyBattle') {
      base = 3;
      if (w.stage === 0) { w.stage = 1; w.dueAt = now + SRS.intervals[1]; }
    } else if (context === 'battle') {
      base = 0;
      if (w.stage === 0) { w.stage = 1; w.dueAt = now + SRS.intervals[1]; }
    } else if (context === 'exam') {
      base = 0;
      if (w.stage === 0) { w.stage = 1; w.dueAt = now + SRS.intervals[1]; }
    }
    if (w.wrong) {
      w.rightStreak = (w.rightStreak || 0) + 1;
      if (w.rightStreak >= 2 || masteredNow) captureWord(st, entry);
    }
    const comp = activeCompanion(st);
    if (comp && comp.id === 'sprout' && base > 0) base += 1;
    touchStudy(st);
    const coins = base > 0 ? earn(st, base) : 0;
    if (context !== 'exam' && context !== 'battle') { st.stats.answers += 1; if (context === 'review' || context === 'storyBattle' || context === 'story' || context === 'wrongPractice' || context === 'studyQuiz') { st.today.correct += 1; st.today.attempts += 1; st.days[dateStr()].correct += 1; st.days[dateStr()].attempts += 1; } }
    if (masteredNow) syncCompanions(st);
    return { coins, mastered: masteredNow, captured, stage: w.stage };
  }
  function captureWord(st, entry) {
    const w = ensureWord(st, entry.id);
    w.wrong = false; w.rightStreak = 0;
    st.wrongOrder = st.wrongOrder.filter((x) => x !== entry.id);
    let first = false;
    if (!w.captured) { w.captured = true; first = true; }
    if (!st.codex.captured[entry.id]) { const core = entry.senses.find((s) => s.core) || entry.senses[0] || {}; st.codex.captured[entry.id] = { kind: monsterKindFor(entry), at: Date.now(), en: entry.en, zh: core.zh || '' }; }
    if (first) earn(st, 5);
    return first;
  }
  function applyWrong(entry, context) {
    const st = state;
    const w = markWrongInternal(st, entry, '');
    touchStudy(st);
    if (context === 'review') { st.today.review += 1; st.days[dateStr()].review += 1; }
    if (context !== 'exam' && context !== 'battle') { st.today.attempts += 1; st.days[dateStr()].attempts += 1; st.stats.answers += 1; }
    return { wrongCount: w.wrongCount, stage: w.stage };
  }
  function removeWrong(entryId) {
    const st = state; const e = W.entryById(entryId); if (!e) return 0;
    const first = captureWord(st, e);
    const coins = first ? 0 : earn(st, 3);
    return coins;
  }
  function recordExamAnswer(entry, correct) {
    const st = state; ensureToday(st);
    st.today.attempts += 1; st.days[dateStr()].attempts += 1; st.stats.answers += 1;
    if (correct) { st.today.correct += 1; st.days[dateStr()].correct += 1; st.stats.correct += 1; }
  }
  function recordBattleAnswer(entry, correct) {
    const st = state; ensureToday(st);
    st.today.attempts += 1; st.days[dateStr()].attempts += 1; st.stats.answers += 1;
    if (correct) { st.today.correct += 1; st.days[dateStr()].correct += 1; st.stats.correct += 1; }
  }
  function addClear() {
    const st = state; ensureToday(st); touchStudy(st);
    st.today.clears += 1; st.days[dateStr()].clears += 1;
  }
  function claimDaily() {
    const st = state; const dp = dailyProgress(st);
    if (!dp.allOk || st.today.claim) return 0;
    st.today.claim = true;
    const coins = earn(st, 50);
    checkAchievements(st);
    saveState();
    return coins;
  }
  function chapterOf(st, bankId) {
    if (!st.chapters[bankId]) st.chapters[bankId] = { introSeen: false, cleared: false, clears: 0 };
    return st.chapters[bankId];
  }

  /* ---------------- 商店 ---------------- */
  function itemDef(id) { return CHARS.find((c) => c.id === id) || WEAPONS.find((w) => w.id === id) || ITEMS.find((i) => i.id === id) || null; }
  function ownsItem(st, id) {
    if (st.owned.includes(id)) return true;
    if (ITEMS.find((i) => i.id === id && i.kind === 'permanent')) return !!st.permanents[id];
    return false;
  }
  function storyUnlocked(st, def) { return def.unlockBank ? !!chapterOf(st, def.unlockBank).cleared : false; }
  function bankGraduated(st, bankId) {
    if (!bankId) return false;
    if (st.flags && st.flags['grad_' + bankId]) return true;
    const pool = W.pool(bankId);
    if (!pool.length) return false;
    return pool.every((e) => { const w = st.words[e.id]; return w && w.stage === 6; });
  }
  function gradUnlocked(st, def) { return def && def.unlockGradBank ? bankGraduated(st, def.unlockGradBank) : false; }
  function itemState(st, def) {
    if (def.kind === 'consumable') return { owned: false, count: st.items[def.id] || 0, equipped: false };
    const owned = ownsItem(st, def.id) || storyUnlocked(st, def) || gradUnlocked(st, def);
    let equipped = false;
    if (owned) {
      if (def.id === st.equipped.char || def.id === st.equipped.weapon) equipped = true;
      if (st.permanents[def.id]) equipped = true;
    }
    return { owned, count: 0, equipped, story: storyUnlocked(st, def) && !st.owned.includes(def.id), grad: gradUnlocked(st, def) && !st.owned.includes(def.id) };
  }
  function buyItem(defId) {
    const st = state; const def = itemDef(defId); if (!def) return { ok: false, reason: 'unknown' };
    if (def.kind === 'consumable') {
      if (st.coins < def.price) return { ok: false, reason: 'poor', need: def.price - st.coins };
      spend(st, def.price); st.items[def.id] = (st.items[def.id] || 0) + 1; saveState();
      return { ok: true, count: st.items[def.id] };
    }
    if (ownsItem(st, def.id) || storyUnlocked(st, def) || gradUnlocked(st, def)) return { ok: false, reason: 'owned' };
    if (def.unlockGradBank) return { ok: false, reason: 'locked' };
    if (st.coins < def.price) return { ok: false, reason: 'poor', need: def.price - st.coins };
    spend(st, def.price);
    if (ITEMS.find((i) => i.id === def.id && i.kind === 'permanent')) st.permanents[def.id] = true; else st.owned.push(def.id);
    saveState();
    return { ok: true };
  }
  function equipItem(defId) {
    const st = state;
    if (defId.startsWith('char_')) { const def = itemDef(defId); if (!def || (!ownsItem(st, defId) && !storyUnlocked(st, def) && !gradUnlocked(st, def))) return false; st.equipped.char = defId; }
    else if (defId.startsWith('wep_')) { const def = itemDef(defId); if (!def || (!ownsItem(st, defId) && !storyUnlocked(st, def) && !gradUnlocked(st, def))) return false; st.equipped.weapon = defId; }
    else if (COMPANIONS.some((c) => c.id === defId)) { if (!st.codex.companions.includes(defId)) return false; st.equipped.companion = defId; }
    saveState();
    return true;
  }
  function grantStoryUnlocks(st, bankId) {
    const gained = [];
    for (const list of [CHARS, WEAPONS, ITEMS]) for (const def of list) {
      if (def.unlockBank === bankId && !st.owned.includes(def.id)) {
        if (ITEMS.find((i) => i.id === def.id && i.kind === 'permanent')) { if (!st.permanents[def.id]) { st.permanents[def.id] = true; gained.push(def); } }
        else { st.owned.push(def.id); gained.push(def); }
      }
    }
    return gained;
  }

  /* ---------------- 装备属性 ---------------- */
  function loadout(st) {
    const ch = CHARS.find((c) => c.id === st.equipped.char) || CHARS[0];
    const wp = WEAPONS.find((w) => w.id === st.equipped.weapon) || WEAPONS[0];
    const comp = activeCompanion(st);
    return {
      char: ch, weapon: wp, companion: comp,
      maxHp: ch.hp + (wp.hp || 0),
      atk: ch.atk + wp.atk,
      crit: (ch.crit || 0) + (wp.crit || 0),
      chargeRate: wp.charge || 1,
      startShield: (ch.shield || 0) + (comp && comp.id === 'shroom' ? 12 : 0),
      hpRegen: 0,
      battleDmgTaken: ch.dmgTaken || 1,
      examHearts: 3 + (ch.extraHeart || 0),
      examAdd: (ch.examAdd || 0) + (wp.examAdd || 0) + (comp && (comp.id === 'wisp' || comp.id === 'king') ? 1 : 0),
      fastBonus: ch.fastBonus || 0,
      listenBonus: ch.listenBonus || 0,
      examTimeBonusMs: ch.examTimeBonusMs || 0,
      ultHeal: wp.ultHeal || 0,
      ultBoost: wp.ultBoost || 1
    };
  }

  /* ---------------- 题目生成（义项 / 词形变化 / 多题型） ---------------- */
  const CHOICE_IDS = ['answer-0', 'answer-1', 'answer-2', 'answer-3'];
  const TYPE_LABEL = { en2zh: '看英选中', zh2en: '看中选英', listen: '听音辨词', cloze: '例句完形', spell: '首字母拼写', form: '词形变化', formWrite: '拼写变形' };
  function coreSenseIndex(entry) { const i = entry.senses.findIndex((s) => s.core); return i < 0 ? 0 : i; }
  function sensePosLabel(pos) { return (pos + ' ' + (W.POS[pos] || '')).trim(); }
  function formList(entry) { return (entry.forms || []).filter((f) => f.value && f.value !== entry.en); }
  function hasFormWrite(entry) { return formList(entry).some((f) => /^[a-z]{3,10}$/.test(f.value) && !f.value.includes(' ')); }
  function pickDistractors(entry, keyOf, n, rng, preferPos, sensePos) {
    const pool = W.pool(entry.bank).filter((e) => e.id !== entry.id);
    const out = []; const seen = new Set([keyOf(entry)]);
    const take = (list) => {
      const arr = shuffle(list.slice(), rng);
      for (const e of arr) { if (out.length >= n) return; const k = keyOf(e); if (seen.has(k)) continue; seen.add(k); out.push(e); }
    };
    const matchesPos = (e) => !sensePos || e.pos === sensePos || e.senses.some((x) => x.pos === sensePos);
    if (preferPos) { take(pool.filter(matchesPos)); take(pool.filter((e) => !matchesPos(e))); } else take(pool);
    return out;
  }
  function pickSenseIndex(entry, type, rng) {
    const core = coreSenseIndex(entry);
    if (entry.senses.length <= 1) return core;
    const others = entry.senses.map((_, i) => i).filter((i) => i !== core);
    if (type === 'listen') {
      const alt = others.filter((i) => entry.senses[i].pron !== entry.senses[core].pron);
      if (alt.length && rng() < 0.45) return alt[Math.floor(rng() * alt.length)];
      return core;
    }
    if (type === 'cloze') {
      const ok = others.filter((i) => entry.senses[i].ex.toLowerCase().includes(entry.en.toLowerCase()));
      if (ok.length && rng() < 0.35) return ok[Math.floor(rng() * ok.length)];
      return core;
    }
    if (rng() < 0.28) return others[Math.floor(rng() * others.length)];
    return core;
  }
  function splitCloze(entry, sense) {
    const ex = sense.ex, en = entry.en;
    const idx = ex.toLowerCase().indexOf(en.toLowerCase());
    if (idx < 0) return null;
    return { before: ex.slice(0, idx), after: ex.slice(idx + en.length) };
  }
  // 构造“看起来合理”的错误词形（用于词形变化题干扰项）
  function naiveForms(base, cat) {
    const out = [];
    const push = (v) => { if (v && !out.includes(v)) out.push(v); };
    const endsE = base.endsWith('e');
    if (cat === 'plural' || cat === 'third') { push(base + 's'); push(base + 'es'); push(base.endsWith('y') ? base.slice(0, -1) + 'ies' : base + 'ies'); }
    else if (cat === 'past' || cat === 'pp') { push(base + (endsE ? 'd' : 'ed')); push(base + 'ed'); push(base.endsWith('y') ? base.slice(0, -1) + 'ied' : base + 'd'); }
    else if (cat === 'ing') { push(base + 'ing'); push((endsE ? base.slice(0, -1) : base) + 'ing'); push(base + base.slice(-1) + 'ing'); }
    else if (cat === 'comp') { push(base + 'er'); push('more ' + base); push(base + 'r'); }
    else if (cat === 'sup') { push(base + 'est'); push('most ' + base); push(base + 'st'); }
    return out;
  }
  function buildFormQuestion(entry, rng, opts) {
    opts = opts || {};
    let list = W.pickFormTargets(entry, rng);
    if (opts.write) list = list.filter((f) => /^[a-z]{3,10}$/.test(f.value));
    list = list.filter((f) => f.value !== entry.en);
    if (!list.length) return null;
    const target = opts.form || list[Math.floor(rng() * list.length)];
    const base = entry.en;
    const core = coreSenseIndex(entry);
    const sense = entry.senses[core];
    if (opts.write) {
      const answer = target.value;
      const tiles = answer.split('').concat([String.fromCharCode(97 + Math.floor(rng() * 26)), String.fromCharCode(97 + Math.floor(rng() * 26))]);
      const tk = shuffle(tiles, rng).map((ch, i) => ({ id: 'tile-' + i, ch, used: false }));
      return {
        id: entry.id + ':formWrite:' + target.label, entryId: entry.id, type: 'formWrite', form: target, senseIndex: core,
        promptText: base + ' → ？', sub: '写出 “' + base + '” 的' + target.label + '（' + sense.zh + '）', answer, answerText: answer,
        tiles: tk, slots: [], options: null, answerIndex: -1, rule: target.rule, baseEn: base
      };
    }
    const correct = target.value;
    const cands = [correct, base];
    for (const nv of naiveForms(base, target.cat)) cands.push(nv);
    for (const f of entry.forms) if (f.value && !f.value.includes(' ') && f.value !== correct) cands.push(f.value);
    // 补足 4 个唯一选项
    const uniq = [];
    for (const c of cands) { if (c && !uniq.some((x) => x.toLowerCase() === c.toLowerCase())) uniq.push(c); }
    let guard = 0;
    while (uniq.length < 4 && guard++ < 10) { const w = naiveForms(base, ['plural', 'past', 'comp', 'ing'][guard % 4]); for (const v of w) if (v && !uniq.some((x) => x.toLowerCase() === v.toLowerCase())) { uniq.push(v); break; } }
    const pick = shuffle(uniq.slice(1), rng).slice(0, Math.min(3, uniq.length - 1));
    const optsArr = shuffle([{ text: correct, correct: true }].concat(pick.map((t) => ({ text: t, correct: false }))), rng);
    const options = optsArr.map((o, i) => ({ id: CHOICE_IDS[i], text: o.text, correct: o.correct }));
    return {
      id: entry.id + ':form:' + target.label, entryId: entry.id, type: 'form', form: target, senseIndex: core,
      promptText: base + ' 的' + target.label + '是？', sub: '选出 “' + base + '” 的正确' + target.label + ' · ' + sense.zh + '（' + target.rule + '）',
      options, answerIndex: options.findIndex((o) => o.correct), answerText: correct, tiles: null, slots: null, rule: target.rule, baseEn: base
    };
  }
  function buildQuestion(entry, type, rng, opts) {
    opts = opts || {};
    if (type === 'form' || type === 'formWrite') {
      const q = buildFormQuestion(entry, rng, { write: type === 'formWrite', form: opts.form });
      if (q) return q;
      type = entry.spellable ? 'spell' : 'en2zh';
    }
    if (type === 'spell' && !entry.spellable) type = clozeOf(entry) ? 'cloze' : 'en2zh';
    if (type === 'cloze' && !clozeOf(entry)) type = 'en2zh';
    const si = opts.senseIndex != null ? opts.senseIndex : pickSenseIndex(entry, type, rng);
    const sense = entry.senses[si] || entry.senses[0];
    const posLab = sensePosLabel(sense.pos);
    const base = { id: entry.id + ':' + type + ':' + si, entryId: entry.id, type, senseIndex: si, secondary: !sense.core };
    if (type === 'spell') {
      const first = entry.en[0];
      const rest = entry.en.slice(1).split('');
      const alphabet = 'abcdefghijklmnopqrstuvwxyz';
      const extras = [];
      while (extras.length < 2) extras.push(alphabet[Math.floor(rng() * 26)]);
      const tiles = shuffle(rest.concat(extras), rng).map((ch, i) => ({ id: 'tile-' + i, ch, used: false }));
      return Object.assign(base, {
        promptText: sense.zh, sub: posLab + ' · 已给出首字母，用字母块拼出完整单词', first, answer: entry.en, answerText: entry.en,
        tiles, slots: [], options: null, answerIndex: -1, rule: ''
      });
    }
    let keyOf, correctText, promptText = '', promptBefore = null, promptAfter = null, sub = '', audio = null;
    if (type === 'en2zh') { keyOf = (e) => (e.senses.find((s) => s.core) || e.senses[0]).zh; correctText = sense.zh; promptText = entry.en; sub = posLab + ' · 选出正确的中文释义'; }
    else if (type === 'zh2en') { keyOf = (e) => e.en; correctText = entry.en; promptText = sense.zh; sub = posLab + ' · 选出正确的英文单词'; }
    else if (type === 'listen') {
      keyOf = (e) => e.en; correctText = entry.en; promptText = ''; sub = '听发音，选出你听到的单词（可重播 / 慢速）';
      const pr = entry.pronunciations[sense.pron] || entry.pronunciations[0];
      audio = pr.audio;
    } else {
      const c = splitCloze(entry, sense) || splitCloze(entry, entry.senses[coreSenseIndex(entry)]) || { before: '', after: '' };
      keyOf = (e) => e.en; correctText = entry.en; promptBefore = c.before; promptAfter = c.after; promptText = c.before + '____' + c.after;
      sub = sense.exZh + ' · 选出合适的词补全句子';
    }
    const ds = pickDistractors(entry, keyOf, 3, rng, type === 'cloze' || type === 'listen' || type === 'en2zh', sense.pos);
    const optsArr = shuffle([{ text: correctText, correct: true }].concat(ds.map((d) => ({ text: keyOf(d), correct: false }))), rng);
    const options = optsArr.map((o, i) => ({ id: CHOICE_IDS[i], text: o.text, correct: o.correct }));
    return Object.assign(base, {
      promptText, promptBefore, promptAfter, sub, audio, answer: correctText, answerText: correctText,
      options, answerIndex: options.findIndex((o) => o.correct), tiles: null, slots: null, rule: ''
    });
  }
  // 根据场景/熟练度/难度选择题型
  function chooseType(context, entry, stage, difficulty, rng, seq) {
    const d = DIFFICULTY[difficulty] || DIFFICULTY.standard;
    const canForm = formList(entry).length > 0;
    const canFormWrite = hasFormWrite(entry);
    const canSpell = entry.spellable;
    const canCloze = !!clozeOf(entry);
    const pickW = (weights) => {
      const list = []; let total = 0;
      for (const [t, w] of Object.entries(weights)) {
        if (t === 'spell' && !canSpell) continue;
        if (t === 'cloze' && !canCloze) continue;
        if ((t === 'form' || t === 'formWrite') && !canForm) continue;
        if (t === 'formWrite' && !canFormWrite) continue;
        total += w; list.push([t, total]);
      }
      if (!list.length) return 'en2zh';
      let r = rng() * total;
      for (const [t, acc] of list) if (r < acc) return t;
      return list[list.length - 1][0];
    };
    if (context === 'studyQuiz') return seq % 2 === 0 ? 'en2zh' : 'listen';
    if (context === 'review' || context === 'wrongPractice' || context === 'story') {
      if (stage <= 1) return seq % 2 === 0 ? 'en2zh' : 'listen';
      if (stage === 2) return pickW({ en2zh: 28, zh2en: 24, listen: 26, cloze: 12, form: 10 });
      if (stage === 3) return pickW({ zh2en: 18, listen: 18, cloze: 28, spell: 16, form: 14, formWrite: 6 });
      return pickW({ listen: 14, cloze: 28, spell: 22, form: 16, formWrite: 12, en2zh: 8 });
    }
    return pickW(d.weights);
  }
  // 生成试卷 / 题组（混合题型，保证每种题型出现）
  function makeExamQuestions(mode, bankId, difficulty, seed, extraEntries) {
    const cfg = examConfig(mode, difficulty);
    const rng = mulberry32(seed);
    const pool = (extraEntries && extraEntries.length ? extraEntries.slice() : W.pool(bankId).slice());
    shuffle(pool, rng);
    const n = cfg.n || 20;
    if (cfg.all === 'spell') { const sp = pool.filter((e) => e.spellable); if (sp.length >= n) { pool.length = 0; pool.push(...sp); } }
    if (cfg.all === 'listen') { const ls = pool.filter((e) => e.audio); if (ls.length >= n) { pool.length = 0; pool.push(...ls); } }
    const d = DIFFICULTY[difficulty] || DIFFICULTY.standard;
    const types = [];
    if (cfg.all) { for (let i = 0; i < n; i++) types.push(cfg.all); }
    else {
      const keys = Object.keys(d.weights);
      const required = ['en2zh', 'zh2en', 'listen', 'cloze', 'spell', 'form', 'formWrite'];
      for (const k of required) if (types.length < n) types.push(k);
      let total = 0; for (const k of keys) total += d.weights[k];
      while (types.length < n) {
        let r = rng() * total, chosen = keys[0];
        for (const k of keys) { r -= d.weights[k]; if (r <= 0) { chosen = k; break; } }
        types.push(chosen);
      }
      shuffle(types, rng);
    }
    const questions = [];
    const used = new Set();
    let idx = 0;
    const fits = (e, t) => {
      if (t === 'spell' || t === 'formWrite') return e.spellable || t === 'formWrite' ? (t === 'formWrite' ? hasFormWrite(e) : e.spellable) : false;
      if (t === 'cloze') return !!clozeOf(e);
      if (t === 'form') return formList(e).length > 0;
      return true;
    };
    for (let i = 0; i < n; i++) {
      let type = types[i];
      let entry = null;
      for (let t = 0; t < pool.length * 2; t++) {
        const cand = pool[(idx++) % pool.length];
        if (used.has(cand.id) && pool.length > n + 4) continue;
        if (!fits(cand, type)) continue;
        entry = cand; break;
      }
      if (!entry) { entry = pool[(idx++) % pool.length]; type = 'en2zh'; }
      used.add(entry.id);
      const q = buildQuestion(entry, type, rng, {});
      if (q.type === 'form' || q.type === 'formWrite') { /* ok */ }
      questions.push(q);
    }
    return { cfg, questions };
  }
  /* ---------------- 章节剧情对白/区域信息 ---------------- */
  function storyOf(bankId) { return STORIES[bankId] || STORIES.primary; }
  function chapterGoalText(st, bankId) {
    const s = STORIES[bankId] || STORIES.primary;
    const ch = chapterOf(st, bankId);
    return ch.cleared ? `${s.region}已通关 · 可用到期词/错词复习再战` : `学会今日新词 → 击退错词小怪兽 → 击败「${s.bossName}」`;
  }

  window.Core = {
    STORAGE_KEY, DAY, SRS, CHARS, WEAPONS, ITEMS, ITEM_TABS, COMPANIONS, ACHIEVEMENTS, STORIES, DIFFICULTY, EXAM_MODES,
    clamp, dateStr, addDays, fmtTime, mulberry32, shuffle, hashStr, esc,
    examConfig, loadState, saveState, getState, replaceState, defaultState,
    entryOf, bankOf, wordOf, ensureWord, masteredTotal, bankStats, newQueue, unseenCount, dueWords, duePreview, wrongWords, allWrongWords, monsterKindFor,
    ensureToday, touchStudy, dailyProgress, activeCompanion, goldMult, earn, spend, syncCompanions, checkAchievements,
    learnRate, applyCorrect, applyWrong, removeWrong, recordExamAnswer, recordBattleAnswer, addClear, claimDaily, chapterOf,
    itemDef, ownsItem, storyUnlocked, bankGraduated, gradUnlocked, itemState, buyItem, equipItem, grantStoryUnlocks, loadout,
    buildQuestion, chooseType, makeExamQuestions, storyOf, chapterGoalText, TYPE_LABEL, coreSenseIndex, sensePosLabel, pickSenseIndex, formList, hasFormWrite,
    planOf, planInfo, dailyNewTarget, setPlan, tryCheckin, daysBetween
  };
})();
