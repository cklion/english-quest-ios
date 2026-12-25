/* 单词像素岛 — 分级词库（按需加载）
 * 6 个词库：primary 小学 / junior 初中 / senior 高中 / cet 大学 CET / ielts 雅思 / toefl 托福
 * 每库：精讲词 146 条（基础 140 + 扩展多义/不规则 6）+ ECDICT 大纲扩展词（见 data/expand-*.js，共 22,943 条，总计 23,819 条）。
 * 基础词条在 data/bank-<id>.js 中按需注入加载（兼容 file:// 与 Android WebView）；
 * extended.js / senses.js 提供多义项、词形变化不规则表、搭配、同反义词、词族、词根与用法辨析。
 */
(function () {
  'use strict';
  const BANK_META = [
    { id: 'primary', name: '小学', en: 'PRIMARY', tag: '基础高频', theme: 'daily', color: '#7bd88f', desc: '小学课标高频词 · 食物/动物/家人/校园/自然', base: 140, expandN: 716 },
    { id: 'junior', name: '初中', en: 'JUNIOR', tag: '中考高频', theme: 'campus', color: '#5ee6c8', desc: '初中课标高频词 · 校园/健康/旅行/环境', base: 140, expandN: 1426 },
    { id: 'senior', name: '高中', en: 'SENIOR', tag: '高考核心', theme: 'travel', color: '#ffd166', desc: '高考高频核心词 · 抽象概念/学术动词/态度', base: 140, expandN: 3472 },
    { id: 'cet', name: '大学 CET', en: 'CET 4/6', tag: '四六级核心', theme: 'work', color: '#5ec8e8', desc: 'CET-4/6 核心高频 · 学术读写/社会议题', base: 140, expandN: 5620 },
    { id: 'ielts', name: '雅思 IELTS', en: 'IELTS', tag: '学术高频', theme: 'campus', color: '#a29bfe', desc: '雅思高频话题词 · 环境/教育/社会/图表', base: 140, expandN: 4874 },
    { id: 'toefl', name: '托福 TOEFL', en: 'TOEFL', tag: '学术进阶', theme: 'work', color: '#ff8fab', desc: '托福学术高频 · 生物/地质/天文/历史/心理', base: 140, expandN: 6835 }
  ];
  const POS = { 'n.': '名词', 'v.': '动词', 'adj.': '形容词', 'adv.': '副词', 'phr.': '短语', 'prep.': '介词', 'pron.': '代词', 'num.': '数词', 'conj.': '连词' };
  const loaded = {};
  const loading = {};
  const allEntries = [];
  const byId = {};

  /* ---------------- 词形变化引擎 ---------------- */
  const IRREG_NOUN = { child: 'children', mouse: 'mice', tooth: 'teeth', foot: 'feet', sheep: 'sheep', fish: 'fish', man: 'men', woman: 'women', person: 'people', leaf: 'leaves', life: 'lives', knife: 'knives', half: 'halves', shelf: 'shelves', species: 'species', series: 'series', means: 'means', phenomenon: 'phenomena', hypothesis: 'hypotheses', thesis: 'theses', crisis: 'crises', analysis: 'analyses', basis: 'bases', shoes: 'shoes', pants: 'pants', customs: 'customs' };
  const UNCOUNTABLE = new Set(['water', 'milk', 'bread', 'rice', 'meat', 'juice', 'air', 'grass', 'wind', 'rain', 'snow', 'weather', 'advice', 'knowledge', 'education', 'health', 'nature', 'homework', 'information', 'furniture', 'luggage', 'traffic', 'research', 'equipment', 'wealth', 'poverty', 'welfare', 'tourism', 'transportation', 'globalization', 'urbanization', 'legislation', 'infrastructure', 'expertise', 'biodiversity', 'flora', 'vegetation', 'obesity', 'nutrition', 'calcium', 'metabolism', 'gravity', 'ecology', 'astronomy', 'botany', 'zoology', 'paleontology', 'archaeology', 'anthropology', 'biochemistry', 'commerce', 'immigration', 'precipitation', 'surveillance', 'skepticism', 'stagnation', 'segregation', 'irrigation', 'conservation', 'consumption', 'unemployment', 'entrepreneurship', 'journalism', 'literacy', 'diversity', 'progress', 'pollution', 'happiness', 'protein', 'fiber', 'oxygen']);
  const IRREG_VERB = {
    build: ['built', 'built'], choose: ['chose', 'chosen'], draw: ['drew', 'drawn'], drink: ['drank', 'drunk'], eat: ['ate', 'eaten'],
    forget: ['forgot', 'forgotten'], get: ['got', 'gotten'], grow: ['grew', 'grown'], mean: ['meant', 'meant'], read: ['read', 'read'],
    run: ['ran', 'run'], sing: ['sang', 'sung'], sleep: ['slept', 'slept'], speak: ['spoke', 'spoken'], swim: ['swam', 'swum'],
    write: ['wrote', 'written'], bear: ['bore', 'borne'], light: ['lit', 'lit'], teach: ['taught', 'taught'], keep: ['kept', 'kept'],
    begin: ['began', 'begun'], break: ['broke', 'broken'], bring: ['brought', 'brought'], buy: ['bought', 'bought'], catch: ['caught', 'caught'],
    come: ['came', 'come'], do: ['did', 'done'], fall: ['fell', 'fallen'], feel: ['felt', 'felt'], find: ['found', 'found'], fly: ['flew', 'flown'],
    give: ['gave', 'given'], go: ['went', 'gone'], have: ['had', 'had'], hear: ['heard', 'heard'], hold: ['held', 'held'], know: ['knew', 'known'],
    leave: ['left', 'left'], lose: ['lost', 'lost'], make: ['made', 'made'], meet: ['met', 'met'], pay: ['paid', 'paid'], put: ['put', 'put'],
    say: ['said', 'said'], see: ['saw', 'seen'], send: ['sent', 'sent'], show: ['showed', 'shown'], sit: ['sat', 'sat'], stand: ['stood', 'stood'],
    take: ['took', 'taken'], tell: ['told', 'told'], think: ['thought', 'thought'], understand: ['understood', 'understood'], wear: ['wore', 'worn'],
    win: ['won', 'won']
  };
  const DOUBLE_CVC = new Set(['commit', 'transmit', 'equip', 'plan', 'stop', 'drop', 'occur', 'prefer', 'refer', 'admit', 'permit', 'regret', 'control', 'begin', 'run', 'swim', 'sit', 'get', 'cut', 'put', 'hit', 'let', 'set', 'shut']);
  const VOWELS = 'aeiou';
  const isVowel = (c) => VOWELS.includes(c);
  const CVC = (w) => w.length >= 3 && !isVowel(w[w.length - 1]) && !isVowel(w[w.length - 2]) && isVowel(w[w.length - 3]) && !'wxy'.includes(w[w.length - 1]);
  function pluralOf(w) {
    if (IRREG_NOUN[w]) return { value: IRREG_NOUN[w], rule: IRREG_NOUN[w] === w ? '单复数同形' : '不规则变化', irregular: true };
    if (UNCOUNTABLE.has(w)) return { value: '', rule: '不可数名词，通常无复数', irregular: false, none: true };
    if (/(s|x|z|ch|sh)$/.test(w)) return { value: w + 'es', rule: '以 s/x/z/ch/sh 结尾，加 -es', irregular: false };
    if (/[^aeiou]y$/.test(w)) return { value: w.slice(0, -1) + 'ies', rule: '辅音字母 + y 结尾，变 y 为 i 再加 -es', irregular: false };
    return { value: w + 's', rule: '规则变化，直接加 -s', irregular: false };
  }
  function thirdOf(w) {
    if (IRREG_VERB[w] && ['have', 'do', 'go'].includes(w)) return w + 'es';
    if (/(s|x|z|ch|sh)$/.test(w)) return { value: w + 'es', rule: '以 s/x/z/ch/sh 结尾，加 -es' };
    if (/o$/.test(w) && !/^(video|radio|piano|photo|zoo|studio)/.test(w)) return { value: w + 'es', rule: '以 o 结尾，加 -es' };
    if (/[^aeiou]y$/.test(w)) return { value: w.slice(0, -1) + 'ies', rule: '辅音字母 + y 结尾，变 y 为 i 再加 -es' };
    return { value: w + 's', rule: '规则变化，直接加 -s' };
  }
  function pastOf(w) {
    if (IRREG_VERB[w]) return { past: IRREG_VERB[w][0], pp: IRREG_VERB[w][1], rule: '不规则动词' + (w === 'read' ? '：拼写不变，读音变为 /red/' : ''), irregular: true };
    if (w.endsWith('e')) return { past: w + 'd', pp: w + 'd', rule: '以 e 结尾，直接加 -d', irregular: false };
    if (/[^aeiou]y$/.test(w)) return { past: w.slice(0, -1) + 'ied', pp: w.slice(0, -1) + 'ied', rule: '辅音字母 + y 结尾，变 y 为 i 再加 -ed', irregular: false };
    if (DOUBLE_CVC.has(w)) return { past: w + w[w.length - 1] + 'ed', pp: w + w[w.length - 1] + 'ed', rule: '重读闭音节，双写末尾辅音字母再加 -ed', irregular: false };
    return { past: w + 'ed', pp: w + 'ed', rule: '规则变化，直接加 -ed', irregular: false };
  }
  function ingOf(w) {
    if (IRREG_VERB[w]) {
      if (w === 'run') return 'running';
      if (w === 'swim') return 'swimming';
      if (w === 'begin') return 'beginning';
      if (w === 'write') return 'writing';
      if (w === 'choose') return 'choosing';
    }
    if (w.endsWith('ie')) return w.slice(0, -2) + 'ying';
    if (w.endsWith('e') && !/(ee|oe|ye)$/.test(w)) return w.slice(0, -1) + 'ing';
    if (DOUBLE_CVC.has(w)) return w + w[w.length - 1] + 'ing';
    return w + 'ing';
  }
  function adjForms(w) {
    const IRREG = { good: ['better', 'best'], bad: ['worse', 'worst'], many: ['more', 'most'], much: ['more', 'most'], little: ['less', 'least'], far: ['farther', 'farthest'], old: ['older', 'oldest'] };
    if (IRREG[w]) return { comp: IRREG[w][0], sup: IRREG[w][1], rule: '不规则变化', irregular: true };
    const NONGRAD = new Set(['enough', 'daily', 'annual', 'ongoing', 'previous', 'current', 'main', 'whole', 'favorite', 'favourite', 'dead', 'alive', 'afraid', 'asleep', 'awake', 'only', 'north', 'south', 'east', 'west']);
    if (NONGRAD.has(w)) return { none: true };
    if (/[^aeiou]y$/.test(w) && w.length >= 3) return { comp: w.slice(0, -1) + 'ier', sup: w.slice(0, -1) + 'iest', rule: '辅音字母 + y 结尾，变 y 为 i 再加 -er/-est', irregular: false };
    const syllables = (w.match(/[aeiouy]+/g) || []).length;
    if (w.length <= 5 && syllables <= 1) {
      if (CVC(w) && !'wxy'.includes(w[w.length - 1])) return { comp: w + w[w.length - 1] + 'er', sup: w + w[w.length - 1] + 'est', rule: '重读闭音节，双写末尾辅音字母再加 -er/-est', irregular: false };
      if (w.endsWith('e')) return { comp: w + 'r', sup: w + 'st', rule: '以 e 结尾，加 -r/-st', irregular: false };
      return { comp: w + 'er', sup: w + 'est', rule: '单音节形容词，加 -er/-est', irregular: false };
    }
    return { comp: 'more ' + w, sup: 'most ' + w, rule: '多音节形容词，用 more / most 构成', irregular: false };
  }
  const PHRASE_FORMS = {
    'get up': [['过去式', 'got up', '不规则动词 get → got'], ['现在分词', 'getting up', '双写 t 加 -ing']],
    'look at': [['过去式', 'looked at', '规则 +ed'], ['现在分词', 'looking at', '规则 +ing']],
    'take part in': [['过去式', 'took part in', '不规则动词 take → took'], ['现在分词', 'taking part in', '去 e 加 -ing']],
    'take care of': [['过去式', 'took care of', '不规则动词 take → took'], ['现在分词', 'taking care of', '去 e 加 -ing']],
    'ice cream': [['复数', 'ice creams', '规则 +s']]
  };
  function autoForms(en, posList) {
    const forms = [];
    const add = (label, value, rule, cat, irregular) => { if (value !== undefined && value !== null) forms.push({ label, value, rule: rule || '', cat, irregular: !!irregular }); };
    if (/\s/.test(en) || en.includes('-')) {
      (PHRASE_FORMS[en] || []).forEach(([label, value, rule]) => add(label, value, rule, 'other', true));
      return forms;
    }
    const pos = posList || [];
    const has = (p) => pos.includes(p);
    const seen = new Set();
    const push = (label, value, rule, cat, irregular) => { if (value === '' || value == null || seen.has(cat + '|' + label)) return; seen.add(cat + '|' + label); add(label, value, rule, cat, irregular); };
    if (has('n.')) { const p = pluralOf(en); if (!p.none) push('复数', p.value, p.rule, 'plural', p.irregular); }
    if (has('v.')) {
      const t = thirdOf(en); push('第三人称单数', t.value, t.rule, 'third', false);
      const p = pastOf(en); push('过去式', p.past, p.rule, 'past', p.irregular); push('过去分词', p.pp, p.rule, 'pp', p.irregular);
      push('现在分词', ingOf(en), '规则变化 +ing（注意去 e / 双写）', 'ing', false);
    }
    if (has('adj.')) { const a = adjForms(en); if (!a.none) { push('比较级', a.comp, a.rule, 'comp', a.irregular); push('最高级', a.sup, a.rule, 'sup', a.irregular); } }
    if (has('adv.') && en === 'early') { push('比较级', 'earlier', '变 y 为 i 加 -er', 'comp', false); push('最高级', 'earliest', '变 y 为 i 加 -est', 'sup', false); }
    return forms;
  }

  /* ---------------- 解析并组装词条 ---------------- */
  function parseLine(line, bank, idx) {
    const p = line.split('|').map((s) => s.trim());
    const [en, ipa, pos, zh, ex, exZh, tip] = p;
    const id = bank + '-' + String(idx + 1).padStart(3, '0');
    return { id, bank, rank: idx + 1, en, ipa, pos, zh, ex, exZh, tip: tip || '', audio: 'audio/words/' + id + '.wav', spellable: /^[a-z]{2,10}$/.test(en) };
  }
  function assemble(e, ext) {
    ext = ext || {};
    const baseSense = { pos: e.pos, zh: e.zh, ex: e.ex, exZh: e.exZh, ipa: e.ipa, core: true, pron: 0 };
    let senses = Array.isArray(ext.senses) && ext.senses.length ? ext.senses.map((s, i) => Object.assign({ pos: e.pos, zh: '', ex: e.ex, exZh: e.exZh, ipa: e.ipa, core: false, pron: 0 }, s)) : [baseSense];
    // 同形异音：按音标顺序生成发音列表；第一读音用基础音频，其他用 -v2/-v3...
    const prons = [];
    for (const s of senses) {
      const ipa = s.ipa || e.ipa;
      let pi = prons.findIndex((x) => x.ipa === ipa);
      if (pi < 0) { pi = prons.length; prons.push({ ipa, audio: pi === 0 ? e.audio : e.audio.replace('.wav', '-v' + (pi + 1) + '.wav') }); }
      s.ipa = ipa; s.pron = pi;
    }
    if (!senses.some((s) => s.core)) senses[0].core = true;
    const posList = [...new Set(senses.map((s) => s.pos))];
    const forms = Array.isArray(ext.forms) ? ext.forms : autoForms(e.en, posList);
    const core = senses.find((s) => s.core) || senses[0];
    const out = Object.assign({}, e, {
      ipa: core.ipa || e.ipa, pos: core.pos || e.pos, zh: core.zh || e.zh, ex: core.ex || e.ex, exZh: core.exZh || e.exZh,
      senses, pronunciations: prons, forms,
      collocations: ext.collocations && ext.collocations.length ? ext.collocations : (e.tip ? [e.tip] : []),
      synonyms: ext.synonyms || [], antonyms: ext.antonyms || [], family: ext.family || [],
      root: ext.root || '', usage: ext.usage || '', confusable: ext.confusable || '',
      isPoly: senses.length > 1, homograph: prons.length > 1
    });
    return out;
  }
  function getRawBank(bankId) {
    return (window.WORD_BANKS_RAW && window.WORD_BANKS_RAW[bankId]) || null;
  }
  function loadScript(src, optional) {
    return new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.src = src;
      sc.onload = () => resolve(true);
      sc.onerror = () => { if (sc.parentNode) sc.parentNode.removeChild(sc); resolve(optional ? false : null); };
      document.head.appendChild(sc);
    });
  }
  function loadBank(bankId) {
    if (loaded[bankId]) return Promise.resolve(loaded[bankId]);
    if (loading[bankId]) return loading[bankId];
    loading[bankId] = (async () => {
      if (!getRawBank(bankId)) {
        const ok = await loadScript('data/bank-' + bankId + '.js', false);
        if (!ok) throw new Error('failed to load bank ' + bankId);
      }
      if (!(window.WORD_BANK_EXPAND && window.WORD_BANK_EXPAND[bankId])) {
        await loadScript('data/expand-' + bankId + '.js', true);
      }
      const raw = getRawBank(bankId);
      if (!raw) throw new Error('bank data missing: ' + bankId);
      const extrasRaw = (window.WORD_EXTRAS && window.WORD_EXTRAS[bankId] && window.WORD_EXTRAS[bankId].lines) || '';
      const extMap = Object.assign({}, (window.WORD_EXT && window.WORD_EXT[bankId]) || {});
      const lines = raw.lines.trim().split('\n').map((l) => l.trim()).filter(Boolean)
        .concat(extrasRaw.trim() ? extrasRaw.trim().split('\n').map((l) => l.trim()).filter(Boolean) : []);
      const words = [];
      lines.forEach((line, i) => {
        const base = parseLine(line, bankId, i);
        const ext = Object.assign({}, extMap[base.en] || {}, (window.WORD_EXT && window.WORD_EXT.more && window.WORD_EXT.more[bankId] && window.WORD_EXT.more[bankId][base.en]) || {});
        const entry = assemble(base, ext);
        words.push(entry); allEntries.push(entry); byId[entry.id] = entry;
      });
      const expand = (window.WORD_BANK_EXPAND && window.WORD_BANK_EXPAND[bankId]) || [];
      let eidx = lines.length;
      for (const x of expand) {
        eidx++;
        const id = bankId + '-' + String(eidx).padStart(3, '0');
        const senses = (x.senses || []).map((sm, si) => Object.assign({ pos: x.pos || 'n.', zh: '', core: si === 0, ipa: x.ipa || '', ex: '', exZh: '', pron: 0 }, sm));
        const baseE = { id, bank: bankId, rank: eidx, en: x.en, ipa: x.ipa || '', pos: (senses[0] && senses[0].pos) || x.pos || '', zh: (senses[0] && senses[0].zh) || x.zh || '', ex: '', exZh: '', tip: x.tip || '', audio: x.audio, spellable: /^[a-z]{2,10}$/.test(x.en) };
        const extO = { senses: senses.length ? senses : undefined, collocations: x.collocations || [] };
        if (Array.isArray(x.forms) && x.forms.length) extO.forms = x.forms;
        const entry = assemble(baseE, extO);
        entry.tags = x.tags || '';
        words.push(entry); allEntries.push(entry); byId[entry.id] = entry;
      }
      const meta = BANK_META.find((b) => b.id === bankId);
      loaded[bankId] = Object.assign({}, meta, { words, count: words.length });
      return loaded[bankId];
    })();
    return loading[bankId];
  }
  function loadAll() { return Promise.all(BANK_META.map((b) => loadBank(b.id))); }
  function bankMeta(id) {
    const m = BANK_META.find((b) => b.id === id) || BANK_META[0];
    if (loaded[id]) return Object.assign({}, m, { count: loaded[id].words.length, loaded: true });
    let count = m.base + (m.expandN || 0);
    const ex = window.WORD_EXTRAS && window.WORD_EXTRAS[id] && window.WORD_EXTRAS[id].lines;
    if (ex) count += ex.trim().split('\n').filter(Boolean).length;
    return Object.assign({}, m, { count, loaded: false });
  }
  function bankCount(id) { return bankMeta(id).count; }
  function entries(bankId) { const b = loaded[bankId]; return b ? b.words : []; }
  function pool(bankId) { return entries(bankId); }
  function entryById(id) { return byId[id] || null; }
  function clozeOf(entry) {
    const s = entry.senses.find((x) => x.core) || entry.senses[0];
    const ex = s.ex, en = entry.en;
    const idx = ex.toLowerCase().indexOf(en.toLowerCase());
    if (idx < 0) return null;
    return { before: ex.slice(0, idx), after: ex.slice(idx + en.length) };
  }
  // 在例句中高亮原形/变形词
  function highlight(text, entry) {
    const forms = (entry.forms || []).map((f) => f.value).filter((v) => v && !v.includes(' ') && v.length > 1);
    const words = [entry.en].concat(forms).filter((v) => v && !v.includes(' '));
    const uniq = [...new Set(words)].sort((a, b) => b.length - a.length);
    if (!uniq.length || /\s/.test(entry.en)) return escapeHtml(text);
    const re = new RegExp('\\b(' + uniq.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'gi');
    let out = '', last = 0, m;
    while ((m = re.exec(text))) {
      out += escapeHtml(text.slice(last, m.index)) + '<span class="hl-form">' + escapeHtml(m[0]) + '</span>';
      last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  // 找出可考的词形变化（优先不规则 / 有辨识度）
  function pickFormTargets(entry, rng) {
    const forms = (entry.forms || []).filter((f) => f.value && f.value !== entry.en && /^[a-z][a-z' -]*$/i.test(f.value));
    if (!forms.length) return [];
    const irregular = forms.filter((f) => f.irregular || f.rule.includes('不规则') || f.rule.includes('双写') || f.rule.includes('变 y') || f.rule.includes('加 -es') || f.rule.includes('同形'));
    return irregular.length ? irregular.concat(forms.filter((f) => !irregular.includes(f))) : forms;
  }

  window.WORDS = {
    BANK_META, bankById: Object.fromEntries(BANK_META.map((b) => [b.id, b])), POS, loadBank, loadAll, bankMeta, bankCount, entries, pool, entryById, clozeOf, highlight, pickFormTargets,
    autoForms, pluralOf, pastOf, ingOf, adjForms, parseLine, assemble,
    get byId() { return byId; },
    get entries() { return allEntries; }
  };
})();
