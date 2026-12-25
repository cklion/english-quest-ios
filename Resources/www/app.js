/* 单词像素岛 v3 — App 外壳：路由、顶部栏、首页/学习/考试/商店/图鉴/统计、设置与词条详情、学习卡片与答题面板渲染 */
(function () {
  'use strict';
  const C = window.Core, W = window.WORDS, A = window.GameAudio;
  const $ = (id) => document.getElementById(id);
  const esc = C.esc;
  const clamp = C.clamp;
  let state = null, world = null;
  const ui = { view: 'home', focus: null, learnTab: 'story', shopTab: 'char', codexTab: 'comp', overlay: null, detailTab: 'senses', detailEntry: null, lastFocus: null };

  /* ---------------- 画布头像 ---------------- */
  function paintPortraits(root) {
    (root || document).querySelectorAll('canvas[data-portrait]').forEach((cv) => {
      const k = cv.getAttribute('data-portrait');
      if (cv._pk !== k) { cv._pk = k; window.PixelSprites.portrait(cv, k); }
    });
  }
  function portraitTag(kind, size) { return `<canvas data-portrait="${esc(kind)}" width="${size || 64}" height="${size || 64}"></canvas>`; }
  function iconTag(name) { return `<i class="px-icon" data-icon="${esc(name)}"></i>`; }

  /* ---------------- 舞台缩放 ---------------- */
  function fitStage() {
    const cs = getComputedStyle($('viewport'));
    const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
    const vw = window.innerWidth, vh = window.innerHeight;
    const aw = Math.max(200, vw - pl - pr), ah = Math.max(120, vh - pt - pb);
    const s = Math.max(0.32, Math.min((aw - 22) / 844, (ah - 22) / 390, 1.72));
    const shell = $('shell');
    shell.style.width = (844 * s) + 'px'; shell.style.height = (390 * s) + 'px';
    shell.style.left = (pl + aw / 2) + 'px'; shell.style.top = (pt + ah / 2) + 'px';
    $('stage').style.transform = 'scale(' + s + ')';
  }

  /* ---------------- Toast / 弹窗 ---------------- */
  const TOAST_ICON_RE = /<i class="px-icon" data-icon="([a-zA-Z0-9_-]+)"><\/i>/g;
  function paintToast(el, text) {
    const str = String(text == null ? '' : text);
    TOAST_ICON_RE.lastIndex = 0;
    let last = 0, m;
    while ((m = TOAST_ICON_RE.exec(str))) {
      if (m.index > last) el.appendChild(document.createTextNode(str.slice(last, m.index)));
      if (window.PixelIcons && window.PixelIcons.has(m[1])) {
        const ic = document.createElement('i'); ic.className = 'px-icon'; ic.setAttribute('data-icon', m[1]); el.appendChild(ic);
      }
      last = TOAST_ICON_RE.lastIndex;
    }
    if (last < str.length) el.appendChild(document.createTextNode(str.slice(last)));
  }
  function toast(text, kind) {
    const wrap = $('toasts'); const el = document.createElement('div');
    el.className = 'toast ' + (kind || ''); paintToast(el, text);
    if (window.PixelIcons) window.PixelIcons.apply(el);
    wrap.appendChild(el);
    while (wrap.children.length > 3) wrap.removeChild(wrap.firstChild);
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1900);
  }
  function openOverlay(html, opts) {
    const ov = $('overlay'); ov.className = 'overlay' + (opts && opts.wide ? ' wide' : '');
    $('overlay-inner').innerHTML = html; ov.hidden = false;
    App.paintPortraits($('overlay-inner'));
    if (window.PixelIcons) window.PixelIcons.apply($('overlay-inner'));
    ui.overlay = opts && opts.name || 'modal';
  }
  function closeOverlay() {
    if (ui.overlay === 'examReport' || ui.overlay === 'battleResult') { /* keep focus until closed by actions */ }
    $('overlay').hidden = true; ui.overlay = null;
  }

  /* ---------------- 顶部栏 ---------------- */
  function updateTop() {
    const st = state;
    $('top-coins').textContent = st.coins;
    $('top-streak').textContent = st.streak.current;
    const t = C.ensureToday(st);
    $('top-new').textContent = `${t.new}/${C.dailyNewTarget(st)}`;
    const due = Object.keys(st.words).filter((id) => id.startsWith(st.settings.bank + '-') && st.words[id].stage >= 1 && st.words[id].stage <= 5 && st.words[id].dueAt <= Date.now()).length;
    $('top-due').textContent = due;
    const b = W.bankMeta(st.settings.bank);
    $('top-bank').textContent = '当前词库：' + b.name;
    const aud = st.settings.audio; const any = aud.voiceOn || aud.sfxOn || aud.bgmOn;
    const ic = $('btn-sound').querySelector('.px-icon'); if (ic) { ic.setAttribute('data-icon', any ? 'soundOn' : 'soundOff'); window.PixelIcons.apply($('btn-sound')); }
    document.querySelectorAll('.nav-btn').forEach((b2) => b2.classList.toggle('active', ui.focus === null && b2.dataset.view === ui.view));
  }
  function syncAudio() {
    const aud = state.settings.audio;
    A.setSettings(aud);
    document.querySelectorAll('.aud-toggle[data-akey]').forEach((btn) => {
      const on = !!aud[btn.dataset.akey]; btn.classList.toggle('on', on);
      const em = btn.querySelector('em'); if (em) em.textContent = on ? 'ON' : 'OFF';
    });
    document.querySelectorAll('input[data-avol]').forEach((inp) => { if (document.activeElement !== inp) inp.value = Math.round((aud[inp.dataset.avol] || 0) * 100); });
  }
  function toggleSound() {
    const aud = state.settings.audio; const on = !(aud.voiceOn || aud.sfxOn || aud.bgmOn);
    aud.voiceOn = aud.sfxOn = aud.bgmOn = on;
    if (!on) { A.stopVoice(); A.bgmPause(); } else if (A.unlocked) A.bgmStart();
    save(); syncAudio(); updateTop();
    A.unlock(); if (on) A.sfx('select');
  }
  function save() { C.saveState(); }

  /* ---------------- 词库进度（无需加载词库） ---------------- */
  function bankProg(id) {
    let learned = 0, mastered = 0, wrong = 0;
    for (const [k, w] of Object.entries(state.words)) {
      if (!k.startsWith(id + '-')) continue;
      if (w.stage > 0) learned++;
      if (w.stage === 6) mastered++;
      if (w.wrong) wrong++;
    }
    const total = W.bankCount(id);
    return { total, learned, mastered, wrong, pct: total ? Math.round((mastered / total) * 100) : 0 };
  }
  function dueCount(bankId) { const now = Date.now(); return Object.keys(state.words).filter((id) => id.startsWith(bankId + '-') && state.words[id].stage >= 1 && state.words[id].stage <= 5 && state.words[id].dueAt <= now).length; }
  function wrongIds(bankId) {
    return Object.keys(state.words).filter((id) => id.startsWith(bankId + '-') && state.words[id].wrong).sort((a, b) => (state.words[b].lastAt || 0) - (state.words[a].lastAt || 0));
  }
  function chapter(bankId) { return C.chapterOf(state, bankId); }

  /* ---------------- 路由 ---------------- */
  function syncFocusExit() { const b = $('btn-focus-exit'); if (b) b.style.display = ui.focus ? '' : 'none'; }
  function go(view) {
    ui.focus = null; ui.view = view; syncFocusExit();
    $('focus').hidden = true; $('app').hidden = false;
    if (App.onLeaveFocus) App.onLeaveFocus();
    renderMain(); updateTop();
  }
  function enterFocus(kind) {
    ui.focus = kind; ui.view = kind === 'story' ? 'learn' : (kind === 'battle' ? 'exam' : ui.view);
    $('app').hidden = true; $('focus').hidden = false; syncFocusExit();
    updateTop();
  }
  function exitFocus() {
    if (App.onLeaveFocus) App.onLeaveFocus();
    ui.focus = null; syncFocusExit(); $('focus').hidden = true; $('app').hidden = false;
    const v = App.returnView || 'home'; App.returnView = null;
    go(v);
  }
  function setPane(html) {
    const p = $('f-pane'); p.innerHTML = html;
    App.paintPortraits(p);
    if (window.PixelIcons) window.PixelIcons.apply(p);
    const sc = p.querySelector('.study-body,.rp-list-scroll,.list-scroll'); // no-op
  }
  function setScene(top, bot) { $('scene-top').innerHTML = top || ''; $('scene-bot').innerHTML = bot || ''; if (window.PixelIcons) { window.PixelIcons.apply($('scene-top')); window.PixelIcons.apply($('scene-bot')); } }
  function applyTheme() { const dark = state.settings.theme === 'dark'; document.documentElement.dataset.theme = dark ? 'dark' : 'light'; if (world && world.setDark) world.setDark(dark); }
  function setWorld(theme, opt) {
    world.setTheme(theme || 'daily'); if (world.setDark) world.setDark(state.settings.theme === 'dark'); world.setMode(opt && opt.mode || 'battle');
    if (world.setHeroKind) world.setHeroKind((state && state.equipped && state.equipped.char) || 'char_mage');
    if (opt && opt.kind) world.setEnemy(opt.kind, opt.phase || 1, opt.visible !== false);
  }

  /* ---------------- 学习卡片 / 扩展学习渲染 ---------------- */
  function ipaTag(ipa) { return ipa ? ' /' + esc(ipa) + '/' : ''; }
  function senseExHTML(entry, sense) { if (!sense.ex) return ''; return W.highlight(sense.ex, entry) + ' <span class="sense-exzh">' + esc(sense.exZh) + '</span>'; }
  function detailTabsHTML(entry, tab) {
    tab = tab || 'senses';
    if (tab === 'senses') {
      return entry.senses.map((s) => `<div class="sense-item ${s.core ? 'core' : ''}">
        <div class="sense-top"><span class="sense-pos">${esc(s.pos)}</span><span class="sense-ipa">/${esc(s.ipa || entry.ipa)}/</span>${s.core ? '<span class="pill gold">核心义</span>' : '<span class="pill">延伸义</span>'}<span class="sense-zh">${esc(s.zh)}</span></div>
        ${s.ex ? '<div class="sense-ex">' + senseExHTML(entry, s) + '</div>' : ''}</div>`).join('');
    }
    if (tab === 'forms') {
      if (!entry.forms.length) return `<div class="ext-text">此词条为短语/固定表达或无常见词形变化。${esc(entry.tip ? '搭配：' + entry.tip : '')}</div>`;
      return `<div class="forms-grid">${entry.forms.map((f) => `<div class="form-item ${f.irregular ? 'irregular' : ''}"><span class="form-label">${esc(f.label)}</span><span class="form-val">${esc(f.value)}</span>${f.irregular ? '<span class="pill gold">不规则</span>' : ''}<span class="form-rule">${esc(f.rule || '')}</span></div>`).join('')}</div>`;
    }
    if (tab === 'colloc') {
      const sec = (title, icon, list, cls) => list && list.length ? `<div class="ext-sec"><h5>${iconTag(icon)}${title}</h5><div class="chips">${list.map((x) => `<span class="ext-chip ${cls || ''}">${esc(x)}</span>`).join('')}</div></div>` : '';
      return sec('常用搭配 / 短语', 'star', entry.collocations) + sec('同义词', 'refresh', entry.synonyms) + sec('反义词', 'cross', entry.antonyms) + sec('词族 / 派生词', 'book', entry.family, 'zh') + (!entry.collocations.length && !entry.synonyms.length && !entry.family.length ? '<div class="ext-text">暂无更多扩展内容，可在例句与释义中体会用法。</div>' : '');
    }
    const sec2 = (title, icon, text) => text ? `<div class="ext-sec"><h5>${iconTag(icon)}${title}</h5><div class="ext-text">${esc(text)}</div></div>` : '';
    let html = '';
    if (entry.homograph) html += `<div class="ext-sec"><h5>${iconTag('speaker')}同形异音</h5><div class="ext-text">${entry.pronunciations.map((p, i) => `<span class="ext-chip">${i + 1}. /${esc(p.ipa)}/</span>`).join(' ')} 读音不同，含义/词性不同，注意区分。</div></div>`;
    html += sec2('用法提示', 'note', entry.usage) + sec2('易混辨析', 'shield', entry.confusable) + sec2('词根 / 记忆提示', 'bolt', entry.root);
    if (!html) html = '<div class="ext-text">暂无额外用法提示。</div>';
    return html;
  }
  function detailModalHTML(entry) {
    const tabs = [['senses', '释义与例句'], ['forms', '词形变化'], ['colloc', '搭配 / 词族'], ['extra', '用法 / 辨析']];
    return `<div class="modal word-modal">
      <div class="modal-head"><h3>${iconTag('book')}词条详情 <small style="font-size:11px;color:#9fa9d8">${esc(entry.pos)} · ${esc(W.bankMeta(entry.bank).name)} · No.${entry.rank}</small></h3><button class="modal-close" type="button" data-act="close-modal">${iconTag('cross')}</button></div>
      <div class="study-head"><div class="sh-main"><div class="study-word"><b>${esc(entry.en)}</b>${entry.pronunciations.map((p, i) => `<span class="ipa">/${esc(p.ipa)}/</span>`).join('')}<span class="ipa dim">${esc(entry.zh)}</span></div>
        <div class="study-tags">${entry.senses.map((s) => `<span class="badge pos">${esc(s.pos)}</span>`).join('')}${entry.isPoly ? '<span class="pill purple">一词多义</span>' : ''}${entry.homograph ? '<span class="pill red">同形异音</span>' : ''}${entry.senses.length === 1 && entry.spellable ? '' : ''}</div></div>
        <div class="sh-tools">${entry.pronunciations.map((p, i) => `<button class="mini-btn" type="button" data-act="speak" data-id="${entry.id}" data-sense="${entry.senses.findIndex((s) => s.pron === i)}" data-slow="0">${iconTag('speaker')}${entry.pronunciations.length > 1 ? '读音' + (i + 1) : '朗读'}</button>`).join('')}<button class="mini-btn" type="button" data-act="speak" data-id="${entry.id}" data-sense="0" data-slow="1">0.7x</button></div></div>
      <div class="study-tabs">${tabs.map(([id, label]) => `<button class="tab ${ui.detailTab === id ? 'sel' : ''}" type="button" data-act="word-tab" data-t="${id}">${label}</button>`).join('')}</div>
      <div class="study-body">${detailTabsHTML(entry, ui.detailTab)}</div></div>`;
  }
  function openWordDetail(id) {
    const entry = W.entryById(id); if (!entry) { toast('词条未加载，请先进入对应词库', 'bad'); return; }
    ui.detailEntry = entry; ui.detailTab = 'senses';
    openOverlay(detailModalHTML(entry), { name: 'word' });
  }

  /* ---------------- 学习卡片（扇贝式，含扩展学习） ---------------- */
  // cur: { entry, revealed, tab }
  function learnCardHTML(entry, revealed, tab, pending) {
    const tabs = [['senses', '释义例句'], ['forms', '词形变化'], ['colloc', '搭配词族'], ['extra', '用法辨析']];
    const head = `<div class="study-head">
      <div class="sh-main"><div class="study-word"><b>${esc(entry.en)}</b>${entry.pronunciations.map((p, i) => `<span class="ipa">/${esc(p.ipa)}/</span>`).join('')}</div>
        <div class="study-tags">${entry.senses.map((s) => `<span class="badge pos">${esc(s.pos)}</span>`).join('')}<span class="pill">${esc(W.bankMeta(entry.bank).name)} · No.${entry.rank}</span>${entry.isPoly ? '<span class="pill purple">一词多义</span>' : ''}${entry.homograph ? '<span class="pill red">同形异音</span>' : ''}${entry.forms.length ? `<span class="pill teal">${entry.forms.length} 个词形</span>` : ''}</div></div>
      <div class="sh-tools">${entry.pronunciations.map((p, i) => `<button class="mini-btn" type="button" data-act="pl-speak" data-i="${entry.senses.findIndex((s) => s.pron === i)}" data-slow="0">${iconTag('speaker')}${entry.pronunciations.length > 1 ? '读音' + (i + 1) : '朗读'}</button>`).join('')}<button class="mini-btn" type="button" data-act="pl-speak" data-i="0" data-slow="1">0.7x 慢速</button></div></div>`;
    if (!revealed) {
      return `<div class="study-card">${head}<div class="front-hint">${iconTag('book')}<b>先回忆这个词的意思与用法</b><div>点击「显示答案」或按 <span class="pill">空格</span> 查看释义、例句、词形变化与扩展学习</div><button class="btn primary big" type="button" data-act="pl-reveal">显示答案 ${iconTag('arrow')}</button></div>
        <div class="rate-row"><button class="rate-btn know" type="button" data-act="pl-rate" data-r="know"><span>认识<small>记得 · 先看答案再下一词</small></span></button><button class="rate-btn fuzzy" type="button" data-act="pl-rate" data-r="fuzzy"><span>模糊<small>有印象 · 先看答案</small></span></button><button class="rate-btn unknown" type="button" data-act="pl-rate" data-r="unknown"><span>不认识<small>第一次见 · 先看答案</small></span></button></div></div>`;
    }
    const rateBtn = (r, label, sub) => pending === r
      ? `<button class="rate-btn ${r} pending" type="button" data-act="pl-rate" data-r="${r}"><span>✓ ${label} · 下一词<small>${sub}</small></span></button>`
      : `<button class="rate-btn ${r}" type="button" data-act="pl-rate" data-r="${r}"><span>${label}<small>${sub}</small></span></button>`;
    return `<div class="study-card">${head}
      <div class="study-tabs">${tabs.map(([id, label]) => `<button class="tab ${tab === id ? 'sel' : ''}" type="button" data-act="pl-tab" data-t="${id}">${label}</button>`).join('')}<span class="flex-spacer"></span><button class="mini-btn" type="button" data-act="pl-detail">${iconTag('book')}完整详情</button></div>
      <div class="study-body">${detailTabsHTML(entry, tab)}</div>
      <div class="rate-row">${rateBtn('know', '认识', '+4 金币 · 1 天后复习')}${rateBtn('fuzzy', '模糊', '+3 金币 · 10 分钟后复习')}${rateBtn('unknown', '不认识', '+2 金币 · 进错词本')}</div></div>`;
  }

  /* ---------------- 强化记忆卡（错词 / 不认识的词：先记忆再自测） ---------------- */
  function memoryCardHTML(entry, m) {
    const relearn = !!(m && m.step && m.step.relearn);
    return `<div class="study-card memory-card">
      <div class="study-head">
        <div class="sh-main"><div class="study-word"><b>${esc(entry.en)}</b>${entry.pronunciations.map((p) => `<span class="ipa">/${esc(p.ipa)}/</span>`).join('')}</div>
          <div class="study-tags">${entry.senses.map((s) => `<span class="badge pos">${esc(s.pos)}</span>`).join('')}<span class="pill">${esc(W.bankMeta(entry.bank).name)} · No.${entry.rank}</span><span class="pill teal">强化记忆卡</span>${relearn ? '<span class="pill gold">记错重考</span>' : ''}</div></div>
        <div class="sh-tools">${entry.pronunciations.map((p, i) => `<button class="mini-btn" type="button" data-act="pl-lspeak" data-id="${entry.id}" data-sense="${entry.senses.findIndex((s) => s.pron === i)}" data-slow="0">${iconTag('speaker')}${entry.pronunciations.length > 1 ? '读音' + (i + 1) : '朗读'}</button>`).join('')}<button class="mini-btn" type="button" data-act="pl-lspeak" data-id="${entry.id}" data-sense="0" data-slow="1">0.7x 慢速</button></div></div>
      <div class="study-body"><div class="mem-senses">${entry.senses.map((s) => `<div class="sense-item ${s.core ? 'core' : ''}"><div class="sense-top"><span class="sense-pos">${esc(s.pos)}</span><span class="sense-ipa">/${esc(s.ipa || entry.ipa)}/</span>${s.core ? '<span class="pill gold">核心义</span>' : '<span class="pill">延伸义</span>'}<span class="sense-zh">${esc(s.zh)}</span></div>${s.ex ? `<div class="sense-ex">${senseExHTML(entry, s)}</div>` : ''}</div>`).join('')}${entry.collocations && entry.collocations.length ? `<div class="ext-text" style="font-size:11px;margin-top:4px">常用搭配：${entry.collocations.map((c) => esc(c)).join(' / ')}</div>` : ''}</div></div>
      <div class="rate-row"><button class="btn primary big" type="button" data-act="pl-mem-next">记住了，马上自测 ${iconTag('arrow')}</button></div>
    </div>`;
  }

  /* ---------------- 做题面板渲染（考试/战斗/剧情/复习共用） ---------------- */
  function quizHTML(cur) {
    const q = cur.q, entry = W.entryById(q.entryId), sense = entry.senses[q.senseIndex] || entry.senses[0];
    const typeLabel = C.TYPE_LABEL[q.type] || q.type;
    const answered = !!cur.answered;
    const elim = cur.elim || [];
    const canSpeak = q.type === 'en2zh' || q.type === 'zh2en' || q.type === 'listen' || q.type === 'spell' || q.type === 'form' || q.type === 'formWrite';
    let top = `<span class="badge b-${q.type}">${esc(typeLabel)}</span><span class="badge pos">${esc(C.sensePosLabel(q.type === 'form' || q.type === 'formWrite' ? entry.senses[C.coreSenseIndex(entry)].pos : sense.pos))}</span>${q.secondary ? '<span class="badge sec">僻义</span>' : ''}${q.isReview ? '<span class="badge sec">复习</span>' : ''}<span class="flex-spacer"></span>`;
    top += `<button class="mini-btn" type="button" data-act="pl-qspeak" data-slow="0">${iconTag('speaker')}朗读</button><button class="mini-btn" type="button" data-act="pl-qspeak" data-slow="1">慢速</button>`;
    if (cur.hintAvailable) top += `<button class="mini-btn" type="button" data-act="pl-hint" ${state.items.hint > 0 && !answered ? '' : 'disabled'}>${iconTag('target')}排除 ${state.items.hint}</button>`;
    if (cur.freezeAvailable) top += `<button class="mini-btn" type="button" data-act="pl-freeze" ${state.items.freeze > 0 && !cur.frozen ? '' : 'disabled'}>${iconTag('clock')}时停 ${state.items.freeze}</button>`;
    let main = '', sub = q.sub || '';
    if (q.type === 'listen') {
      main = `<div class="listen-prompt"><button class="big-speak" type="button" data-act="pl-qspeak" data-slow="0">${iconTag('speaker')}播放</button><button class="mini-btn" type="button" data-act="pl-qspeak" data-slow="1">0.7x 慢速</button><span class="lp-text">听音辨词</span></div>`;
      sub = '🔊 ' + sub + (state.permanents.exampleHint ? ` · 提示：${esc(sense.exZh)}` : '');
    } else if (q.type === 'cloze') {
      main = `<span class="enpart">${esc(q.promptBefore)}</span><span class="blank">____</span><span class="enpart">${esc(q.promptAfter)}</span>`;
      sub = `<span class="hl">${esc(sense.exZh)}</span> · 选出合适的词补全句子`;
    } else if (q.type === 'form') {
      main = `${esc(q.baseEn)} <span class="arrow">→</span> ${esc(q.form.label)}`;
      sub = '选出正确的' + esc(q.form.label) + ' · ' + esc(sense.zh) + (state.permanents.exampleHint ? ` · 例句：${esc(sense.exZh)}` : '');
    } else if (q.type === 'spell' || q.type === 'formWrite') {
      main = esc(q.type === 'spell' ? sense.zh : q.baseEn + ' 的' + q.form.label);
      sub = esc(q.type === 'spell' ? (C.sensePosLabel(sense.pos) + ' · 首字母已给出，拼出完整单词') : ('写出 “' + q.baseEn + '” 的' + q.form.label + ' · ' + sense.zh)) + (state.permanents.exampleHint ? ` · 例：${esc(sense.exZh)}` : '');
    } else if (q.type === 'zh2en') {
      main = esc(q.promptText); sub = esc(sub) + (state.permanents.exampleHint ? ` · 例：${esc(sense.exZh)}` : '');
    } else {
      main = esc(q.promptText); sub = esc(sub) + (state.permanents.exampleHint ? ` · 例：${esc(sense.exZh)}` : '');
    }
    const mainCls = (q.type === 'cloze') ? 'cloze' : (q.type === 'zh2en' || q.type === 'spell' || q.type === 'formWrite' ? 'zh' : (q.type === 'form' ? 'form' : ''));
    let body = '';
    if (q.type === 'spell' || q.type === 'formWrite') {
      const first = q.type === 'spell' ? q.first : '';
      let slotsHtml = '';
      for (let i = 0; i < q.answer.length; i++) {
        if (i === 0 && first) { slotsHtml += `<span class="slot fixed">${esc(first)}</span>`; continue; }
        const si = i - first.length;
        const ti = q.slots[si];
        const ch = ti == null ? '' : q.tiles[ti].ch;
        slotsHtml += `<span class="slot ${ti != null ? 'filled' : ''} ${!answered && si === q.slots.length ? 'caret' : ''}" data-act="pl-slot" data-i="${si}">${esc(ch)}</span>`;
      }
      body = `<div class="spell-area"><div class="spell-slots">${slotsHtml}</div><div class="spell-tiles">${q.tiles.map((t, i) => `<button class="tile ${t.used ? 'used' : ''}" type="button" data-act="pl-tile" data-i="${i}" ${answered || t.used ? 'disabled' : ''}>${esc(t.ch)}</button>`).join('')}</div>
        <div class="spell-actions"><button class="btn small ghost" type="button" data-act="pl-s-back" ${answered || !q.slots.length ? 'disabled' : ''}>⌫ 退格</button><button class="btn small ghost" type="button" data-act="pl-s-clear" ${answered || !q.slots.length ? 'disabled' : ''}>清空</button><button class="btn small primary" type="button" data-act="pl-s-submit" ${answered || q.slots.length !== q.answer.length - first.length ? 'disabled' : ''}>检查 ✓</button></div></div>`;
    } else {
      body = `<div class="answers">${q.options.map((o, i) => {
        const isEn = q.type !== 'en2zh';
        const long = o.text.length > (isEn ? 17 : 11);
        let cls = `opt opt-${i} ${isEn ? 'en' : 'zh'}`;
        if (elim.includes(i)) cls += ' elim';
        if (Array.isArray(cur.revealCorrect) ? cur.revealCorrect.includes(i) : (answered && o.correct)) cls += ' correct';
        if (cur.selected === i && !o.correct) cls += ' wrong';
        return `<button class="${cls}" type="button" data-act="pl-answer" data-i="${i}" title="${esc(o.text)}" ${answered || elim.includes(i) ? 'disabled' : ''}><span class="key">${'ABCD'[i]}</span><span class="opt-text${long ? ' long' : ''}">${esc(o.text)}</span></button>`;
      }).join('')}</div>`;
    }
    return `<div class="prompt-card"><div class="prompt-top">${top}</div><div class="prompt-main ${mainCls}">${main}</div><div class="prompt-sub">${sub}</div></div>${body}${feedbackHTML(cur)}`;
  }
  function feedbackHTML(cur) {
    const fb = cur.feedback;
    if (!fb) {
      const tip = cur.tip || '答对得分并推进剧情；答错会显示讲解与例句。';
      return `<div class="learn-card tip"><div class="learn-row1"><span class="learn-badge">${iconTag('bolt')}小提示</span><span class="learn-zh">${esc(tip)}</span></div><div class="learn-ex">${esc(cur.tip2 || '可按 1-4 / A-D 选择，空格显示/继续 · 答完可点单词听发音')}</div><div class="learn-exzh">${cur.retry ? '别灰心，再试一次！' : ''}</div></div>`;
    }
    const e = W.entryById(fb.entryId); if (!e) return '';
    const sense = e.senses[fb.senseIndex] || e.senses[0];
    const kind = fb.correct ? 'correct' : 'wrong';
    let badge = fb.correct ? `${iconTag('check')}${fb.retry ? '补答正确' : '答对了'}${fb.points ? ' +' + fb.points : ''}` : `${iconTag('cross')}${fb.kind === 'timeout' ? '超时' : (fb.retryable ? '再想想' : '答错了')}`;
    let line2 = '', line3 = '';
    const fallbackEx = e.collocations && e.collocations.length ? `常用搭配：${e.collocations.join(' / ')}` : `记住：${sense.pos} ${sense.zh}`;
    if (fb.rule) { line2 = `<div class="learn-exzh"><span class="learn-rule">规则：${esc(fb.rule)}</span> → 正确答案：${esc(e.en)}（${esc(fb.formLabel || '')}）</div>`; line3 = e.senses[C.coreSenseIndex(e)].ex || fallbackEx; }
    else if (sense.ex) {
      line2 = `<div class="learn-ex">${W.highlight(sense.ex, e)}</div>`;
      line3 = `<div class="learn-exzh">${esc(sense.exZh)}</div>`;
    } else {
      line2 = `<div class="learn-ex">${esc(sense.pos)} ${esc(sense.zh)}</div>`;
      line3 = `<div class="learn-exzh">${esc(fallbackEx)}</div>`;
    }
    const tools = `<span class="learn-tools"><button class="mini-btn" type="button" data-act="pl-lspeak" data-id="${e.id}" data-sense="${fb.senseIndex || 0}" data-slow="0">${iconTag('speaker')}再听</button><button class="mini-btn" type="button" data-act="pl-lspeak" data-id="${e.id}" data-sense="${fb.senseIndex || 0}" data-slow="1">0.7x</button><button class="mini-btn" type="button" data-act="pl-ldetail" data-id="${e.id}">详情</button></span>`;
    return `<div class="learn-card ${kind}" data-ga-feedback><div class="learn-row1"><span class="learn-badge">${badge}</span><span class="learn-word" data-act="pl-lspeak" data-id="${e.id}" data-sense="${fb.senseIndex || 0}" data-slow="0">${esc(e.en)}</span><span class="learn-ipa">/${esc(sense.ipa || e.ipa)}/</span><span class="learn-zh">${esc(sense.zh)}</span>${tools}</div>${line2}${line3}</div>`;
  }

  /* ---------------- 音频 ---------------- */
  function speakAudio(path, slow, btn) {
    if (!path) return;
    A.unlock(); A.preloadVoice(path);
    document.querySelectorAll('.mini-btn.speaking').forEach((b) => b.classList.remove('speaking'));
    if (btn) btn.classList.add('speaking');
    A.speak(path, { slow: !!slow });
  }
  function speakEntry(entry, senseIdx, slow, btn) {
    if (!entry) return;
    const s = entry.senses[senseIdx] || entry.senses[0];
    const pr = entry.pronunciations[s.pron] || entry.pronunciations[0];
    speakAudio(pr.audio, slow, btn);
  }
  function autoSpeakQ(q) {
    const e = W.entryById(q.entryId); if (!e) return;
    if (q.type === 'listen') { speakAudio(q.audio || e.pronunciations[0].audio, false, null); return; }
    if (state.permanents.autoVoice) { const s = e.senses[q.senseIndex] || e.senses[0]; const pr = e.pronunciations[s.pron] || e.pronunciations[0]; speakAudio(pr.audio, false, null); }
  }

  /* ---------------- 各 Hub 视图 ---------------- */
  function bankChipsHTML(active, act) {
    return W.BANK_META.map((b) => `<button class="chip ${b.id === active ? 'sel' : ''}" type="button" data-act="${act}" data-bank="${b.id}">${esc(b.name)}<small>${b.count}</small></button>`).join('');
  }
  function bookCardHTML(x, selected) {
    const p = bankProg(x.id), c2 = chapter(x.id), meta = C.storyOf(x.id);
    return `<button class="book-card ${selected ? 'sel' : ''}" type="button" data-act="pick-book" data-bank="${x.id}" style="--bc:${x.color}" aria-label="选择词库 ${esc(x.name)}">
      <span class="book-spine"></span>
      <div class="book-cover">
        <span class="book-tag">${esc(x.en)}</span>
        <div class="book-glyph">${iconTag('book')}</div>
        <div class="book-title">${esc(x.name)}</div>
        <div class="book-sub">${esc(x.tag)} · ${p.total} 词</div>
        <div class="book-region">✦ ${esc(meta.region)} ${c2.cleared ? '· 已通关' : ''}</div>
        <div class="book-prog"><div class="bar teal"><i style="width:${p.pct}%"></i></div><small>已掌握 ${p.mastered}/${p.total}</small></div>
        ${selected ? '<span class="book-now">当前</span>' : ''}
      </div>
      <span class="book-pages"></span>
    </button>`;
  }
  function bankPickerHTML() {
    const cur = state.settings.bank;
    const total = W.BANK_META.reduce((n, x) => n + W.bankCount(x.id), 0);
    return `<div class="modal bank-modal">
      <div class="modal-head"><h3>${iconTag('book')} 选择词库 <small>${W.BANK_META.length} 档 · ${total} 词 · 左右滑动书本，点击封面切换</small></h3><button class="modal-close" type="button" data-act="close-modal">${iconTag('cross')}</button></div>
      <div class="book-stage">
        <button class="book-nav" type="button" data-act="book-scroll" data-dir="-1" aria-label="上一本">‹</button>
        <div class="book-shelf" id="book-shelf">${W.BANK_META.map((x) => bookCardHTML(x, x.id === cur)).join('')}</div>
        <button class="book-nav" type="button" data-act="book-scroll" data-dir="1" aria-label="下一本">›</button>
      </div>
      <div class="book-dots">${W.BANK_META.map((x) => `<i class="${x.id === cur ? 'on' : ''}" data-bank="${x.id}"></i>`).join('')}</div>
      <div class="book-foot"><span class="hint">切换词库会保留各词库的计划与学习进度 · 当前词库：${esc(W.bankMeta(cur).name)}</span><span class="flex-spacer"></span><button class="btn ghost small" type="button" data-act="close-modal">关闭</button></div>
    </div>`;
  }
  function openBankPicker() {
    if (ui.focus) { toast('请先点「← 返回」再切换词库', ''); return; }
    openOverlay(bankPickerHTML(), { name: 'bank' });
    const shelf = $('book-shelf'); const sel = shelf && shelf.querySelector('.book-card.sel');
    if (sel && sel.scrollIntoView) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  async function pickBook(id) {
    await ensureBank(id);
    state.settings.bank = id; save();
    closeOverlay(); renderMain(); updateTop();
    if (App.onSettingsChange) App.onSettingsChange();
    A.sfx('select');
    toast('已切换到「' + W.bankMeta(id).name + '」词库', 'good');
  }
  function renderHome() {
    const st = state, s = st.settings, b = W.bankMeta(s.bank);
    const dp = C.dailyProgress(st);
    const pi = C.planInfo(st, s.bank);
    const planState = pi.paused ? '已暂停' : pi.expired ? '已到期' : (pi.active ? '进行中' : '未启用');
    const planCls = pi.expired ? 'red' : (pi.active && !pi.paused ? 'teal' : '');
    const planPct = pi.total ? Math.round((pi.total - pi.unseen) / pi.total * 100) : 0;
    const goals = dp.items.map((g) => `<div class="goal-row ${g.ok ? 'done' : ''}"><div class="gr-top"><span>${g.ok ? '✓ ' : ''}${esc(g.label)}${g.sub ? ' · ' + esc(g.sub) : ''}</span><b>${g.v}/${g.target}${esc(g.unit)}</b></div><div class="bar ${g.ok ? 'green' : 'teal'}"><i style="width:${clamp(g.target ? g.v / g.target * 100 : 100, 0, 100)}%"></i></div></div>`).join('');
    const cal = [];
    for (let i = 6; i >= 0; i--) { const d = C.addDays(C.dateStr(), -i); cal.push(`<i class="${st.days[d] && st.days[d].studied ? 'on' : ''} ${i === 0 ? 'today' : ''}" title="${d}"></i>`); }
    const comp = C.activeCompanion(st);
    return `<div class="view"><div class="home home-v2">
      <div class="home-left">
        <div class="plan-box">
          <div class="plan-head"><span>${iconTag('target')} 学习计划 · ${esc(b.name)} <small>共 ${pi.days} 天</small></span><span class="pill ${planCls}">${planState}</span></div>
          <div class="plan-range">${iconTag('clock')} <b>${pi.startDate}</b> 至 <b>${pi.endDate}</b> · 共 <b>${pi.days}</b> 天</div>
          <div class="plan-range">今日应学 <b>${C.dailyNewTarget(st)}</b> 词${pi.active ? ' · 已学 ' + st.today.new : ''} · 剩余 <b>${pi.unseen}</b> 词 · 剩余 <b>${pi.daysLeft}</b> 天</div>
          <div class="bar teal"><i style="width:${planPct}%"></i></div>
          <div class="plan-edit">
            <span class="pe-label">自定义天数</span>
            <input id="plan-days-input" class="plan-input num" type="number" min="1" max="3650" value="${pi.days}" inputmode="numeric" aria-label="计划天数">
            <button class="btn small teal" type="button" data-act="plan-apply-days">应用天数</button>
          </div>
          <div class="plan-edit">
            <span class="pe-label">起始</span>
            <input id="plan-start" class="plan-input date" type="date" value="${pi.startDate}" aria-label="起始日期">
            <span class="pe-label">截止</span>
            <input id="plan-end" class="plan-input date" type="date" value="${pi.endDate}" aria-label="截止日期">
            <button class="btn small teal" type="button" data-act="plan-apply-range">应用日期</button>
          </div>
          <div class="plan-actions">
            <button class="mini-text" type="button" data-act="plan-restart">重新开始</button><button class="mini-text" type="button" data-act="plan-pause">${pi.paused ? '恢复计划' : '暂停计划'}</button><button class="mini-text" type="button" data-act="plan-clear">重置计划</button>
          </div>
        </div>
      </div>
      <div class="home-right">
        <div class="goal-box">
          <div class="goal-box-head"><span>${iconTag('target')} 今日任务</span><span>正确率 ${dp.acc}%</span></div>
          <div class="goal-grid">${goals}</div>
          <div class="claim-row">
            <button class="btn small ${dp.allOk && !dp.claimed ? 'primary' : 'ghost'}" type="button" data-act="claim-daily" ${dp.allOk && !dp.claimed ? '' : 'disabled'}>${dp.claimed ? '今日奖励已领取' : '领取今日奖励 +50'}</button>
            <span class="hint">${dp.allOk ? (dp.claimed ? '明天继续加油！' : '任务完成，快领取金币！') : '完成今日新学与到期复习后可领 50 金币'}</span>
          </div>
        </div>
        <div class="home-strip">${iconTag('fire')}连续打卡 <b style="font-family:var(--font-en);color:var(--orange)">${st.streak.current}</b> 天 · 最佳 ${st.streak.best} 天<span class="cal-mini">${cal.join('')}</span></div>
        <div class="home-strip">${iconTag('egg')}随行词灵：<b>${comp ? esc(comp.name) + ' · ' + esc(comp.passive) : '尚未孵化（掌握 3 词解锁）'}</b></div>
      </div>
    </div></div>`;
  }
  function renderLearn() {
    const st = state, s = st.settings, b = W.bankMeta(s.bank), meta = C.storyOf(s.bank), ch = chapter(s.bank), prog = bankProg(s.bank);
    const tab = ui.learnTab;
    const newQ = C.newQueue(st, s.bank), due = C.dueWords(st, s.bank), wrong = C.allWrongWords(st, s.bank);
    let body = '';
    if (tab === 'story') {
      body = `<div class="chapter-card">
        <div class="chapter-art">${portraitTag(meta.npc.kind, 64)}<span>${esc(meta.region)}</span></div>
        <div class="chapter-info">
          <h3>${esc(b.name)}篇 · ${esc(meta.region)} ${ch.cleared ? '<span class="pill gold">★ 已通关</span>' : ''}</h3>
          <div class="ch-sub">向导「${esc(meta.npc.name)}」与你同行 · 章节 Boss「${esc(meta.bossName)}」 · 首通奖励：${esc(meta.reward)}</div>
          <div class="ch-goal"><b>章节目标：</b>${esc(C.chapterGoalText(st, s.bank))}<br><b>今日进度：</b>新学 ${st.today.new}/${C.dailyNewTarget(st)} · 到期复习 ${st.today.review} 词 · 待复习 ${due.length} 词 · 错词 ${wrong.length} 个 · 本库掌握 ${prog.mastered}/${prog.total}</div>
          <div class="ch-actions">
            <button class="btn primary" type="button" data-act="start-story">${newQ.length ? `开始今日剧情学习（${Math.min(6, newQ.length)} 词）` : (due.length ? `进入剧情复习战（${Math.min(4, due.length)} 词）` : (ch.cleared ? '再战剧情（复习战）' : '开始剧情'))} ${iconTag('arrow')}</button>
            ${due.length ? `<button class="btn ghost" type="button" data-act="start-review" data-kind="due">到期复习 (${due.length})</button>` : ''}
            <span class="prog">${esc(meta.fragment || '')}</span>
          </div>
        </div></div>`;
    } else if (tab === 'due') {
      body = `<div class="two-col"><div class="list-panel"><div class="list-head">${iconTag('refresh')}今日到期复习<span class="cnt">${due.length} 词</span></div><div class="list-scroll">${due.length ? due.map((e) => { const w = state.words[e.id]; return wordRowHTML(e, `<span class="pill teal">${C.SRS.names[w.stage]}</span><span class="pill">${C.fmtTime(Math.max(0, w.dueAt - Date.now()))} 前到期</span>`); }).join('') : `<div class="empty">${iconTag('check')}<b>今日暂无到期复习</b><div>学习新词并完成首次复习后，单词会按 1→3→7→15 天的间隔回到这里。</div></div>`}</div></div>
        <div class="learn-side"><div class="side-card"><h4>${iconTag('clock')}SRS 复习计划</h4>今日待复习 <b>${due.length}</b> 词<br>今日已完成 <b>${st.today.review}</b> 词<br>明天到期 <b>${C.duePreview(st, s.bank, 1)}</b> 词<br>3 天内 <b>${C.duePreview(st, s.bank, 3)}</b> 词</div>
        <div class="side-card"><h4>${iconTag('refresh')}间隔规则</h4>学习中 10 分钟 → 1 天 → 3 天 → 7 天 → 15 天 → 已掌握。答对升级，答错/模糊降级并进入错词本。</div>
        <button class="btn primary" type="button" data-act="start-review" data-kind="due" ${due.length ? '' : 'disabled'}>开始复习 ${due.length ? '(' + Math.min(20, due.length) + ')' : ''} ${iconTag('arrow')}</button>
        <button class="btn ghost" type="button" data-act="learn-tab" data-t="wrong">去错词本 (${wrong.length})</button></div></div>`;
    } else {
      body = `<div class="two-col"><div class="list-panel"><div class="list-head">${iconTag('skull')}错词本 · 错词小怪兽<span class="cnt">${wrong.length} 个</span></div><div class="list-scroll">${wrong.length ? wrong.map((e) => { const w = state.words[e.id]; const mk = C.monsterKindFor(e); return wordRowHTML(e, `<span class="pill red">错 ${w.wrongCount || 1} 次</span><span class="pill">${w.rightStreak ? '再答对 ' + (2 - w.rightStreak) + ' 次收服' : '答对 2 次可收服'}</span>`, mk, e.id); }).join('') : `<div class="empty">${iconTag('trophy')}<b>错词本空空的，太棒了！</b><div>答错或标为「模糊 / 不认识」的词会变成错词小怪兽住在这里；连续答对 2 次即可收服进图鉴。</div></div>`}</div></div>
        <div class="learn-side">
          <div class="side-card"><h4>${iconTag('skull')}错词小怪兽</h4>答错或标为「模糊 / 不认识」的词会变成小怪兽住在这里。连续答对 2 次即可收服进图鉴；也可以手动标记已掌握。</div>
          <div class="wrong-actions">
            <button class="btn primary wrong-main" type="button" data-act="start-memory" ${wrong.length ? '' : 'disabled'}>${iconTag('bolt')} 强化记忆 (${wrong.length}) ${iconTag('arrow')}</button>
            <button class="btn ghost wrong-sub" type="button" data-act="go" data-view="codex">${iconTag('egg')} 查看词灵图鉴</button>
          </div>
        </div></div>`;
    }
    return `<div class="view">
      <div class="learn-bar"><div class="tabs"><button class="tab ${tab === 'story' ? 'sel' : ''}" type="button" data-act="learn-tab" data-t="story">今日剧情</button><button class="tab ${tab === 'due' ? 'sel' : ''}" type="button" data-act="learn-tab" data-t="due">到期复习 ${due.length ? '(' + due.length + ')' : ''}</button><button class="tab ${tab === 'wrong' ? 'sel' : ''}" type="button" data-act="learn-tab" data-t="wrong">错词本 ${wrong.length ? '(' + wrong.length + ')' : ''}</button></div></div>
      ${body}</div>`;
  }
  function wordRowHTML(e, metaHtml, monKind, detailBtnId) {
    const mk = monKind || 'slime';
    return `<div class="word-row">${portraitTag(mk, 40)}<div class="wr-main"><div class="wr-en">${esc(e.en)} <small>/${esc(e.ipa)}/ ${esc(e.pos)}</small></div><div class="wr-zh">${esc(e.zh)}</div><div class="wr-meta">${metaHtml || ''}</div></div>
      <div class="wr-actions"><button class="mini-ic" type="button" data-act="speak" data-id="${e.id}" data-sense="0" data-slow="0" title="朗读">${iconTag('speaker')}</button><button class="mini-text" type="button" data-act="word-detail" data-id="${e.id}">详情</button>${e.id && state.words[e.id] && state.words[e.id].wrong ? `<button class="mini-text ok" type="button" data-act="move-wrong" data-id="${e.id}">已掌握</button>` : ''}</div></div>`;
  }
  function renderExamHub() {
    const st = state, s = st.settings, b = W.bankMeta(s.bank), lo = C.loadout(st);
    ui.examMode = ui.examMode || 'full';
    const cards = C.EXAM_MODES.map((m) => {
      const cfg = C.examConfig(m.id, s.difficulty);
      const info = m.id === 'bossRush' ? '3 只 Boss · 装备生效' : m.id === 'endless' ? `60 秒 · 无尽词灵潮` : `${cfg.n} 题 · ${C.fmtTime(cfg.timeMs)}${cfg.hearts ? ' · ' + (cfg.hearts + (lo.char.extraHeart || 0)) + ' 心' : ' · 答错扣时'}`;
      const hist = st.exam.history.find((h) => h.bank === s.bank && h.mode === m.id && h.difficulty === s.difficulty);
      return `<button class="exam-card ${ui.examMode === m.id ? 'sel' : ''}" type="button" data-act="pick-exam" data-mode="${m.id}">
        <span class="ec-en">${esc(m.en)}</span><div class="ec-head">${iconTag(m.icon)}${esc(m.name)}</div><div class="ec-desc">${esc(m.desc)}</div>
        <div class="ec-info">${esc(info)}</div><div class="ec-best">${hist ? `最佳 ${hist.grade} · ${hist.score} 分 · ${Math.round(hist.accuracy * 100)}%` : '尚无记录'}</div></button>`;
    }).join('');
    const hist = st.exam.history.filter((h) => h.bank === s.bank).slice(0, 3);
    const selM = C.EXAM_MODES.find((m) => m.id === ui.examMode) || C.EXAM_MODES[0];
    const accGoal = Number(s.examAccuracyGoal) || 0;
    return `<div class="view">
      <div class="row" style="flex:none"><div class="sec-title">${iconTag('note')}考试模式 <small>EXAM &amp; CHALLENGE</small></div><span class="flex-spacer"></span></div>
      <div class="exam-opts">
        <span class="opt-label">难度</span>${['easy', 'standard', 'hard'].map((d) => `<button class="diff-chip ${s.difficulty === d ? 'sel' : ''}" type="button" data-act="pick-diff" data-d="${d}">${esc(C.DIFFICULTY[d].name)}<small>${d.toUpperCase()}</small></button>`).join('')}
        <span class="opt-sep"></span>
        <span class="opt-label">正确率目标</span>${[[0, '不设'], [70, '70%'], [80, '80%'], [90, '90%']].map(([v, label]) => `<button class="diff-chip ${accGoal === v ? 'sel' : ''}" type="button" data-act="set-opt" data-key="examAccuracyGoal" data-v="${v}">${label}</button>`).join('')}
      </div>
      <div class="exam-grid">${cards}</div>
      <div class="exam-foot">
        <span class="pill teal">${iconTag('hero')}${esc(lo.char.name)}</span><span class="pill gold">${iconTag('sword')}${esc(lo.weapon.name)}</span>${lo.companion ? `<span class="pill purple">${iconTag('egg')}${esc(lo.companion.name)}</span>` : ''}
        <span style="font-size:10.5px;color:#9fa9d8">装备生效：答对额外 +${lo.examAdd} 分 · 生命 ${lo.examHearts}</span><span class="flex-spacer"></span>
        <span style="font-size:10.5px;color:#8f9bd0">${hist.length ? '最近：' + hist.map((h) => h.grade + ' ' + h.score).join(' / ') : '暂无历史成绩'}</span>
        <button class="btn primary" type="button" data-act="start-exam" data-mode="${selM.id}">开始「${esc(selM.name)}」${iconTag('arrow')}</button>
      </div></div>`;
  }
  function renderShop() {
    const st = state, tab = ui.shopTab;
    const list = tab === 'char' ? C.CHARS : tab === 'weapon' ? C.WEAPONS : C.ITEMS;
    const defs = tab === 'skill' ? list.filter((i) => i.id === 'comboCharm' || i.id === 'autoVoice' || i.id === 'exampleHint') : list;
    const items = tab === 'skill' ? C.ITEMS : defs;
    const bankMasteredN = (bankId) => Object.keys(st.words).filter((id) => id.startsWith(bankId + '-') && st.words[id].stage === 6).length;
    const unlockedAny = (def) => C.ownsItem(st, def.id) || C.storyUnlocked(st, def) || C.gradUnlocked(st, def);
    const html = items.map((def) => {
      const stt = C.itemState(st, def);
      let art = '', foot = '', cls = '';
      if (def.id.startsWith('char_')) art = portraitTag(def.id, 64);
      else if (def.id.startsWith('wep_')) art = portraitTag(def.id, 64);
      else art = iconTag(def.icon || 'star');
      if (def.kind === 'consumable') {
        foot = `<button class="btn small primary" type="button" data-act="shop-buy" data-id="${def.id}">购买</button><span class="price">${iconTag('coin')}${def.price}</span><span class="owned-badge">持有 ×${stt.count}</span>`;
      } else if (stt.grad) {
        cls = stt.equipped ? 'equipped' : 'owned';
        foot = stt.equipped ? `<span class="owned-badge">${iconTag('check')}已装备</span>` : `<button class="btn small teal" type="button" data-act="shop-equip" data-id="${def.id}">装备</button><span class="owned-badge">${iconTag('trophy')}结业解锁</span>`;
      } else if (stt.story) {
        cls = 'owned'; foot = `<span class="owned-badge">${iconTag('check')}剧情已解锁</span>`;
      } else if (stt.owned) {
        cls = stt.equipped ? 'equipped' : 'owned';
        foot = stt.equipped ? `<span class="owned-badge">${iconTag('check')}已装备</span>` : `<button class="btn small teal" type="button" data-act="shop-equip" data-id="${def.id}">装备</button><span class="owned-badge">已拥有</span>`;
      } else if (def.unlockGradBank) {
        foot = `<span class="tag-story">完整学完「${esc(W.bankMeta(def.unlockGradBank).name)}」词库并结业解锁（已掌握 ${bankMasteredN(def.unlockGradBank)}/${W.bankCount(def.unlockGradBank)}）</span>`;
      } else {
        foot = `<button class="btn small primary" type="button" data-act="shop-buy" data-id="${def.id}">购买</button><span class="price">${iconTag('coin')}${def.price}</span>${def.unlockBank ? `<span class="tag-story">或通关「${esc(W.bankMeta(def.unlockBank).name)}」解锁</span>` : ''}`;
      }
      const sub = def.battle && def.exam ? `<div class="ext-text" style="font-size:10px;color:#8f9bd0">战斗：${esc(def.battle)}<br>考试：${esc(def.exam)}</div>` : '';
      return `<div class="shop-card ${cls}"><div class="sc-art">${art}</div><div class="sc-body"><div class="sc-name">${esc(def.name)}${def.en && def.id.startsWith('char_') ? `<small>${esc(def.en)}</small>` : ''}</div><div class="sc-desc">${esc(def.desc || '')}</div>${sub || (def.id.startsWith('char_') ? `<div class="sc-desc">HP ${def.hp} · ATK ${def.atk} · 暴击 ${def.crit}%</div>` : '')}${def.id.startsWith('wep_') ? `<div class="sc-desc">攻击 +${def.atk} · 暴击 +${def.crit}% · 考试 +${def.examAdd} 分/题</div>` : ''}<div class="sc-foot">${foot}</div></div></div>`;
    }).join('');
    const ownedCount = C.CHARS.filter(unlockedAny).length + '/' + C.CHARS.length + ' 角色 · ' + C.WEAPONS.filter(unlockedAny).length + '/' + C.WEAPONS.length + ' 武器';
    return `<div class="view">
      <div class="shop-top"><div class="sec-title">${iconTag('bag')}像素商店 <small>SHOP</small></div><div class="tabs" style="margin-left:8px"><button class="tab ${tab === 'char' ? 'sel' : ''}" type="button" data-act="shop-tab" data-t="char">角色 ${iconTag('hero')}</button><button class="tab ${tab === 'weapon' ? 'sel' : ''}" type="button" data-act="shop-tab" data-t="weapon">武器 ${iconTag('sword')}</button><button class="tab ${tab === 'skill' ? 'sel' : ''}" type="button" data-act="shop-tab" data-t="skill">技能 / 道具 ${iconTag('bolt')}</button></div><span class="flex-spacer"></span><span class="pill">${ownedCount}</span></div>
      <div class="shop-grid">${html}</div>
      <div style="flex:none;font-size:10.5px;color:#8f9bd0;line-height:1.3">消耗品在战斗/考试中生效：排除器、时停沙漏需在答题时点击使用；护盾药水、复活羽毛、双倍金币卡在下一场战斗/考试自动生效。完整学完并结业任意词库，可免费解锁对应的专属角色。</div></div>`;
  }
  function renderCodex() {
    const st = state, tab = ui.codexTab;
    const totalM = C.masteredTotal(st);
    const comps = C.COMPANIONS.map((c) => {
      const hatched = st.codex.companions.includes(c.id), active = st.equipped.companion === c.id;
      return `<div class="comp-card ${hatched ? 'hatched' : 'locked'} ${active ? 'active' : ''}">${portraitTag(c.kind, 64)}<div class="cc-body"><div class="cc-name">${esc(c.name)}<small>${esc(c.en)}</small></div><div class="cc-pass">${hatched ? '✦ ' + esc(c.passive) : '？？？ 孵化后解锁被动'}</div><div class="cc-need">${hatched ? (active ? '✓ 当前随行' : '已孵化 · 可设为随行') : `需掌握 ${c.need} 词（当前 ${Math.min(totalM, c.need)}/${c.need}）`}</div>${hatched && !active ? `<button class="mini-text" type="button" data-act="comp-set" data-id="${c.id}" style="margin-top:3px">设为随行</button>` : ''}</div></div>`;
    }).join('');
    const caps = Object.entries(st.codex.captured || {});
    const mons = caps.length ? caps.map(([id, info]) => { const e = W.entryById(id); const en = info.en || (e && e.en) || id; const zh = info.zh || (e && ((e.senses.find((x) => x.core) || e.senses[0] || {}).zh)) || ''; return `<div class="mon-card">${portraitTag(info.kind || 'slime', 48)}<div><b>${esc(en)}</b><span>${esc(zh)}</span></div></div>`; }).join('') : '';
    const wrongNow = wrongIds(st.settings.bank).length;
    let body;
    if (tab === 'comp') {
      body = `<div class="comp-grid">${comps}</div>`;
    } else {
      body = `<div class="sbox" style="flex:none"><h4>${iconTag('skull')}错词小怪兽图鉴 <span class="pill red" style="margin-left:auto">已收服 ${caps.length} 只</span></h4><div class="ext-text" style="margin-bottom:5px">答错/模糊的词会变成错词小怪兽。连续答对 2 次即可收服并永久收录到这里；当前词库还有 <b>${wrongNow}</b> 只待收服。</div>${caps.length ? `<div class="mon-grid">${mons}</div>` : `<div class="empty" style="min-height:120px">${iconTag('egg')}<b>还没有收服任何小怪兽</b><div>去「学习 → 错词本」点「强化记忆」，连续答对 2 次即可收服！</div></div>`}</div>`;
    }
    return `<div class="view"><div class="row" style="flex:none"><div class="sec-title">${iconTag('egg')}词灵图鉴 <small>CODEX</small></div><div class="tabs" style="margin-left:8px"><button class="tab ${tab === 'comp' ? 'sel' : ''}" type="button" data-act="codex-tab" data-t="comp">词灵伙伴 ${C.COMPANIONS.filter((c) => st.codex.companions.includes(c.id)).length}/${C.COMPANIONS.length}</button><button class="tab ${tab === 'mon' ? 'sel' : ''}" type="button" data-act="codex-tab" data-t="mon">错词小怪兽 ${caps.length}</button></div><span class="flex-spacer"></span><span class="pill teal">已掌握 ${totalM} 词</span></div>
      <div style="flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden">${body}</div></div>`;
  }
  function curMonthLabel() { const d = new Date(); return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月'; }
  function monthCalHTML(st) {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7; // 周一开头
    const dim = new Date(y, m + 1, 0).getDate(); const today = C.dateStr();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push('<i style="background:transparent;box-shadow:none"></i>');
    for (let day = 1; day <= dim; day++) {
      const ds = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const rec = st.days[ds] || {}; const on = !!rec.checkin; const past = ds < today;
      cells.push(`<i class="${on ? 'on' : ''} ${ds === today ? 'today' : ''}" title="${ds}${on ? ' ✓ 已打卡' : past ? ' 未打卡' : ''}" style="${on ? 'display:grid;place-items:center;color:#062e29;font-style:normal;font-size:9px;font-weight:900' : past ? 'opacity:.75' : 'opacity:.45'}">${on ? '✓' : day}${ds === today && on ? '' : ''}</i>`);
    }
    return '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;font-size:9px;color:#8f9bd0;text-align:center;margin-bottom:2px"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div><div class="cal-grid" style="grid-template-columns:repeat(7,1fr)">' + cells.join('') + '</div>';
  }
  function renderStats() {
    const st = state, s = st.settings;
    let learned = 0, mastered = 0; for (const w of Object.values(st.words)) { if (w.stage > 0) learned++; if (w.stage === 6) mastered++; }
    const total = W.BANK_META.reduce((a, b) => a + W.bankCount(b.id), 0);
    const t = st.today; const acc = t.attempts ? Math.round(t.correct / t.attempts * 100) : 0;
    const bp = W.BANK_META.map((b) => { const p = bankProg(b.id); return `<div class="bp-row"><span class="bp-name">${esc(b.name)}</span><div class="bar teal"><i style="width:${p.pct}%"></i></div><span class="bp-val">${p.mastered}/${p.total} · ${p.pct}%</span></div>`; }).join('');
    const dueNow = Object.keys(st.words).filter((id) => { const w = st.words[id]; return w.stage >= 1 && w.stage <= 5 && w.dueAt <= Date.now(); }).length;
    const plan = [['今日', dueNow], ['明天', dueCountIn(1)], ['3 天内', dueCountIn(3)], ['7 天内', dueCountIn(7)], ['学习中', Object.values(st.words).filter((w) => w.stage >= 1 && w.stage <= 2).length], ['已掌握', mastered]];
    const maxPlan = Math.max(1, ...plan.map((p) => p[1]));
    const planHtml = plan.map(([label, v]) => `<div class="plan-col"><b>${v}</b><div class="pbar" style="height:${Math.max(3, Math.round(v / maxPlan * 52))}px"></div><span>${label}</span></div>`).join('');
    const calHtml = monthCalHTML(st);
    const hist = st.exam.history.slice(0, 6);
    const histHtml = hist.length ? hist.map((h) => `<div class="hist-row"><span class="g ${esc(h.grade)}">${esc(h.grade)}</span><div class="h-main"><b>${esc((C.EXAM_MODES.find((m) => m.id === h.mode) || {}).name || h.mode)} · ${esc(h.bankName || h.bank)}</b><small>${new Date(h.at).toLocaleDateString()} · 正确率 ${Math.round(h.accuracy * 100)}% · 用时 ${C.fmtTime(h.timeUsedMs)} · ${esc(C.DIFFICULTY[h.difficulty] ? C.DIFFICULTY[h.difficulty].name : '')}</small></div><span class="h-score">${h.score}</span></div>`).join('') : '<div class="empty" style="min-height:70px">还没有考试记录，去考试模式试试吧！</div>';
    const achHtml = C.ACHIEVEMENTS.map((a) => { const on = st.achievements.includes(a.id); return `<div class="ach ${on ? 'on' : ''}">${iconTag(on ? 'trophy' : 'lock')}<div><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div></div>`; }).join('');
    return `<div class="view scroll">
      <div class="stat-cards">
        <div class="stat-card"><span>已掌握 MASTERED</span><b>${mastered}<em> / ${total}</em></b></div>
        <div class="stat-card"><span>学习中 LEARNING</span><b>${Math.max(0, learned - mastered)}</b></div>
        <div class="stat-card"><span>今日新学 / 复习</span><b>${t.new}<em> / </em>${t.review}</b></div>
        <div class="stat-card"><span>今日正确率</span><b>${acc}<em>% (${t.correct}/${t.attempts})</em></b></div>
        <div class="stat-card"><span>累计学习 / 连续</span><b>${Object.values(st.days).filter((d) => d.studied).length}<em> 天 / </em>${st.streak.current}<em> 天</em></b></div>
        <div class="stat-card"><span>累计获得金币</span><b>${st.totalCoins}</b></div>
      </div>
      <div class="stats-grid">
        <div>
          <div class="sbox"><h4>${iconTag('book')}词库进度（按已掌握词数）</h4>${bp}</div>
          <div class="sbox"><h4>${iconTag('clock')}复习计划概览 · 遗忘曲线队列</h4><div class="plan-chart">${planHtml}</div></div>
          <div class="sbox"><h4>${iconTag('fire')}打卡日历 · ${curMonthLabel()} <span class="pill gold" style="margin-left:auto">累计打卡 ${st.checkinDays || 0} 天</span></h4>${calHtml}<div style="font-size:10px;color:#8f9bd0;margin-top:4px">✓ 绿格 = 已打卡（连续用金框标出）· 仅当日达标可打卡，漏卡不可补签，次日重新开始 · 连续学习 ${st.streak.current} 天 / 最佳 ${st.streak.best} 天</div></div>
        </div>
        <div>
          <div class="sbox"><h4>${iconTag('note')}考试 / 挑战历史 <span class="pill" style="margin-left:auto">${st.exam.history.length} 次</span></h4>${histHtml}</div>
          <div class="sbox"><h4>${iconTag('trophy')}成就徽章 <span class="pill gold" style="margin-left:auto">${st.achievements.length}/${C.ACHIEVEMENTS.length}</span></h4><div class="ach-grid">${achHtml}</div></div>
          <div class="sbox"><h4>${iconTag('gear')}数据管理</h4><div class="row"><button class="btn small ghost" type="button" data-act="reset-confirm">重置全部进度</button><span style="font-size:10px;color:#8f9bd0">清空金币、词库进度、商店、词灵与全部设置（不可恢复）</span></div></div>
        </div>
      </div></div>`;
  }
  function dueCountIn(days) { const end = Date.now() + days * C.DAY; return Object.values(st_words()).filter((w) => w.stage >= 1 && w.stage <= 5 && w.dueAt <= end).length; }
  function st_words() { return state.words; }

  /* ---------------- 设置弹窗 ---------------- */
  function settingsHTML() {
    const s = state.settings, aud = s.audio;
    const audRow = (key, label) => `<div class="aud-item"><button class="aud-toggle ${aud[key + 'On'] ? 'on' : ''}" type="button" data-act="aud-toggle" data-key="${key}On" data-akey="${key}On"><span class="led"></span>${label}<em>${aud[key + 'On'] ? 'ON' : 'OFF'}</em></button><input type="range" min="0" max="100" step="1" value="${Math.round((aud[key + 'Vol'] || 0) * 100)}" data-avol="${key + 'Vol'}" aria-label="${label}音量"></div>`;
    return `<div class="modal settings-wrap">
      <div class="modal-head"><h3>${iconTag('gear')}设置 <small style="font-size:11px;color:#9fa9d8">主题 / 音频</small></h3><button class="modal-close" type="button" data-act="close-modal">${iconTag('cross')}</button></div>
      <div class="set-cols">
        <div class="set-col">
          <div class="side-card" style="margin:0"><h4>${iconTag('star')}主题</h4>
            <div class="set-row"><span class="sl">外观</span><div class="stepper"><button class="step-btn ${s.theme !== 'dark' ? 'sel' : ''}" type="button" data-act="set-opt" data-key="theme" data-v="light">浅色清新</button><button class="step-btn ${s.theme === 'dark' ? 'sel' : ''}" type="button" data-act="set-opt" data-key="theme" data-v="dark">深色夜间</button></div></div>
            <div class="ext-text" style="font-size:10.5px;color:#8f9bd0;margin-top:4px">切换整个应用的像素配色风格。</div>
          </div>
        </div>
        <div class="set-col">
          <div class="side-card" style="margin:0"><h4>${iconTag('speaker')}音频设置（全部离线）</h4><div class="aud-set">${audRow('voice', '发音')}${audRow('sfx', '音效')}${audRow('bgm', '音乐')}</div><div class="ext-text" style="font-size:10.5px;color:#8f9bd0;margin-top:5px">内置离线发音：精讲词 WAV + 大纲扩展词 MP3（Windows Zira 预生成，共 1.2 万+ 独立发音）；音效与 chiptune BGM 由 WebAudio 实时合成。首次点击/触摸后解锁声音。</div></div>
        </div>
      </div></div>`;
  }

  function memoryIntroHTML(helpOnly) {
    return `<div class="modal mem-intro">
      <div class="modal-head"><h3>${iconTag('bolt')} 强化记忆 · 玩法说明</h3><button class="modal-close" type="button" data-act="close-memory-intro" data-help="${helpOnly ? 1 : 0}">${iconTag('cross')}</button></div>
      <div class="mem-steps">
        <div class="mem-step"><b>1</b><div><b>记忆卡</b><span>先看单词、音标、释义和例句；点喇叭可朗读，支持 0.7x 慢速。</span></div></div>
        <div class="mem-step"><b>2</b><div><b>马上自测</b><span>点「记住了，马上自测」做一道回忆题；答对 +3 金币，连续答对 2 次可收服错词小怪兽。</span></div></div>
        <div class="mem-step"><b>3</b><div><b>答错重考</b><span>答错会立即显示正确答案与解析，并在本轮末尾再记一遍、再考一次，直到记牢。</span></div></div>
      </div>
      ${helpOnly ? '' : '<label class="mem-never"><input type="checkbox" id="mem-intro-never"> 不再提示（以后点「强化记忆」直接开始）</label>'}
      <div class="rp-foot"><span class="hint">${helpOnly ? '' : '每次进入都会弹出，直到勾选不再提示'}</span><button class="btn primary" type="button" data-act="close-memory-intro" data-help="${helpOnly ? 1 : 0}">${helpOnly ? '知道了' : '开始强化记忆'} ${iconTag('arrow')}</button></div>
    </div>`;
  }
  function openMemoryIntro(helpOnly) { openOverlay(memoryIntroHTML(!!helpOnly), { name: 'memoryIntro' }); }
  /* ---------------- 主视图渲染 ---------------- */
  function renderMain() {
    if (ui.focus) return;
    const main = $('main');
    let html = '';
    if (ui.view === 'home') html = renderHome();
    else if (ui.view === 'learn') html = renderLearn();
    else if (ui.view === 'exam') html = renderExamHub();
    else if (ui.view === 'shop') html = renderShop();
    else if (ui.view === 'codex') html = renderCodex();
    else html = renderStats();
    main.innerHTML = html;
    paintPortraits(main);
    if (window.PixelIcons) window.PixelIcons.apply(main);
    updateTop();
  }

  /* ---------------- 事件 ---------------- */
  async function ensureBank(id) { if (!W.pool(id).length) await W.loadBank(id); }
  async function pickBank(id) {
    await ensureBank(id);
    state.settings.bank = id; save(); App.renderMain(); updateTop();
  }
  async function onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act;
    if (App.playAction && App.playAction(act, el, e)) return;
    switch (act) {
      case 'go': go(el.dataset.view); break;
      case 'go-exam': go('exam'); break;
      case 'open-bank-picker': openBankPicker(); break;
      case 'pick-book': pickBook(el.dataset.bank); break;
      case 'book-scroll': { const sh = $('book-shelf'); if (sh) sh.scrollBy({ left: Number(el.dataset.dir || 1) * 236, behavior: 'smooth' }); break; }
      case 'pick-bank': if (ui.focus) break; pickBank(el.dataset.bank); break;
      case 'learn-bank': case 'exam-bank': if (el.dataset.bank !== state.settings.bank) pickBank(el.dataset.bank); break;
      case 'learn-tab': ui.learnTab = el.dataset.t; renderMain(); break;
      case 'shop-tab': ui.shopTab = el.dataset.t; renderMain(); break;
      case 'codex-tab': ui.codexTab = el.dataset.t; renderMain(); break;
      case 'pick-exam': ui.examMode = el.dataset.mode; renderMain(); break;
      case 'pick-diff': state.settings.difficulty = el.dataset.d; save(); renderMain(); break;
      case 'claim-daily': { const n = C.claimDaily(); if (n > 0) { toast(`今日目标达成！金币 +${n}`, 'good'); A.sfx('win'); } save(); renderMain(); break; }
      case 'start-story': if (App.startStory) App.startStory(); break;
      case 'start-review': if (App.startReview) App.startReview(el.dataset.kind); break;
      case 'start-exam': if (App.startExam) App.startExam(el.dataset.mode); break;
      case 'open-settings': openOverlay(settingsHTML(), { name: 'settings' }); break;
      case 'close-memory-intro': { const never = document.getElementById('mem-intro-never'); if (never && never.checked) { state.settings.memoryIntroOff = true; save(); } closeOverlay(); A.sfx('select'); break; }
      case 'close-modal': closeOverlay(); break;
      case 'toggle-sound': toggleSound(); break;
      case 'set-opt': { const k = el.dataset.key, v = el.dataset.v; state.settings[k] = ['difficulty', 'theme'].includes(k) ? v : Number(v); if (k === 'theme') { applyTheme(); if (App.world) App.world.draw(); } save(); if (ui.overlay === 'settings') openOverlay(settingsHTML(), { name: 'settings' }); renderMain(); if (App.onSettingsChange) App.onSettingsChange(); break; }
      case 'aud-toggle': { const key = el.dataset.key; state.settings.audio[key] = !state.settings.audio[key]; if (key === 'voiceOn' && !state.settings.audio.voiceOn) A.stopVoice(); save(); syncAudio(); updateTop(); if (key === 'voiceOn' && state.settings.audio.voiceOn) { A.unlock(); const e0 = W.pool(state.settings.bank)[0] || W.pool('primary')[0]; if (e0) { A.preloadVoice(e0.audio); A.speak(e0.audio, {}); } } if (ui.overlay === 'settings') openOverlay(settingsHTML(), { name: 'settings' }); break; }
      case 'reset-confirm': openOverlay(`<div class="modal" style="width:420px"><div class="modal-head"><h3>${iconTag('gear')}重置全部进度？</h3></div><div class="ext-text">将清空所有单词进度、金币、商店物品、词灵伙伴、考试记录与设置，且无法恢复。</div><div class="rp-foot"><span class="hint">建议谨慎操作</span><button class="btn ghost" type="button" data-act="close-modal">取消</button><button class="btn primary" type="button" data-act="reset-data">确认重置</button></div></div>`, { name: 'confirm' }); break;
      case 'reset-data': localStorage.removeItem(C.STORAGE_KEY); location.reload(); break;
      case 'shop-buy': { const r = C.buyItem(el.dataset.id); if (r.ok) { toast('购买成功！', 'good'); A.sfx('correct', { streak: 2 }); } else if (r.reason === 'poor') { toast(`金币不足，还差 ${r.need} 金币`, 'bad'); A.sfx('wrong'); } else if (r.reason === 'owned') toast('已经拥有啦'); else if (r.reason === 'locked') toast('需完整学完对应词库并结业解锁', 'bad'); save(); renderMain(); break; }
      case 'shop-equip': { const ok = C.equipItem(el.dataset.id); if (ok) { toast('已装备！', 'good'); A.sfx('select'); } save(); renderMain(); break; }
      case 'comp-set': { C.equipItem(el.dataset.id); toast('已切换随行词灵', 'good'); save(); renderMain(); break; }
      case 'word-detail': openWordDetail(el.dataset.id); break;
      case 'word-tab': ui.detailTab = el.dataset.t; if (ui.detailEntry) openOverlay(detailModalHTML(ui.detailEntry), { name: 'word' }); break;
      case 'move-wrong': { const coins = C.removeWrong(el.dataset.id); save(); toast('已移出错词本并收服小怪兽' + (coins ? ` +${coins} 金币` : ''), 'good'); A.sfx('correct', { streak: 2 }); renderMain(); break; }
      case 'plan-apply-days': {
        const raw = (document.getElementById('plan-days-input') || {}).value;
        const v = Math.round(Number(raw));
        if (!(v >= 1 && v <= 3650)) { toast('请输入 1-3650 之间的天数', 'bad'); break; }
        const pi2 = C.setPlan(state, state.settings.bank, { days: v });
        save(); renderMain(); A.sfx('select');
        toast('已设置 ' + pi2.days + ' 天计划（' + pi2.startDate + ' 至 ' + pi2.endDate + '），每日应学 ' + pi2.need + ' 词', 'good');
        break;
      }
      case 'plan-apply-range': {
        const sd = (document.getElementById('plan-start') || {}).value || '';
        const ed = (document.getElementById('plan-end') || {}).value || '';
        const validDate = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && !isNaN(new Date(x + 'T00:00:00').getTime());
        if (!validDate(sd) || !validDate(ed)) { toast('请选择有效的起始日期和截止日期', 'bad'); break; }
        if (ed < sd) { toast('截止日期不能早于起始日期', 'bad'); break; }
        const span = C.daysBetween(sd, ed) + 1;
        if (span > 3650) { toast('日期范围过长（最多 3650 天）', 'bad'); break; }
        const pi2 = C.setPlan(state, state.settings.bank, { start: sd, end: ed });
        save(); renderMain(); A.sfx('select');
        toast('已设置计划 ' + pi2.startDate + ' 至 ' + pi2.endDate + '（共 ' + pi2.days + ' 天），每日应学 ' + pi2.need + ' 词', 'good');
        break;
      }
      case 'plan-pause': { const pi = C.planInfo(state, state.settings.bank); C.setPlan(state, state.settings.bank, { paused: !pi.paused }); save(); renderMain(); toast(pi.paused ? '计划已恢复' : '计划已暂停（保留进度）', ''); break; }
      case 'plan-restart': { const pi = C.planInfo(state, state.settings.bank); C.setPlan(state, state.settings.bank, { restart: true, days: pi.days }); save(); renderMain(); toast('计划已从今天重新开始', 'good'); break; }
      case 'plan-clear': { const today = C.dateStr(); state.plans[state.settings.bank] = { days: 14, start: today, end: C.addDays(today, 13), active: false, paused: false }; save(); renderMain(); toast('已停用计划（按默认每日 10 词），重设天数或日期即可启用', ''); break; }
      case 'speak': { const e = W.entryById(el.dataset.id); if (e) speakEntry(e, Number(el.dataset.sense || 0), el.dataset.slow === '1', el); break; }
      default: break;
    }
  }
  async function onKeyDown(e) {
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (App.playKey && App.playKey(e)) return;
    if (e.key === 'Escape') {
      if (ui.overlay) { if (['examReport', 'battleResult'].includes(ui.overlay)) return; closeOverlay(); e.preventDefault(); }
      else if (ui.focus) { if (App.handleEscape && App.handleEscape()) { e.preventDefault(); } }
    }
  }
  function bindGlobal() {
    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown);
    const ov = $('overlay');
    ov.addEventListener('click', (e) => { if (e.target === ov && ui.overlay === 'settings' || e.target === ov && ui.overlay === 'word' || e.target === ov && ui.overlay === 'confirm' || e.target === ov && ui.overlay === 'plan' || e.target === ov && ui.overlay === 'bank') closeOverlay(); });
    document.addEventListener('input', (e) => {
      const t = e.target; if (!t.matches || !t.matches('input[data-avol]')) return;
      const key = t.dataset.avol; state.settings.audio[key] = clamp(Number(t.value) / 100, 0, 1);
      const onKey = key.replace('Vol', 'On'); if (Number(t.value) > 0 && !state.settings.audio[onKey]) state.settings.audio[onKey] = true;
      save(); A.setSettings(state.settings.audio); updateTop();
      if (ui.overlay === 'settings') syncAudio();
    });
    window.addEventListener('resize', fitStage); window.addEventListener('orientationchange', () => setTimeout(fitStage, 60));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fitStage);
    const unlock = () => { A.unlock(); if (state && state.settings.audio.bgmOn && A.unlocked) A.bgmStart(); };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    A.onChange(() => {
      document.querySelectorAll('.mini-btn.speaking').forEach((b) => { if (!A.voicePlaying) b.classList.remove('speaking'); });
    });
  }

  /* ---------------- 主循环 ---------------- */
  let prevT = 0;
  function loop(now) {
    if (!prevT) prevT = now;
    let dt = now - prevT; prevT = now;
    if (dt < 0) dt = 0; if (dt > 120) dt = 120;
    if (ui.focus && App.focusTick) App.focusTick(dt);
    if (world) { world.update(dt / 1000); world.draw(); }
    requestAnimationFrame(loop);
  }

  /* ---------------- 启动 ---------------- */
  const App = {
    C, W, A, ui, $, esc, toast, openOverlay, closeOverlay, fitStage, save, renderMain, updateTop, go, enterFocus, exitFocus,
    setPane, setScene, setWorld, paintPortraits, portraitTag, iconTag,
    learnCardHTML, memoryCardHTML, quizHTML, feedbackHTML, detailTabsHTML, openWordDetail, settingsHTML, renderMain, openMemoryIntro, openBankPicker,
    speakAudio, speakEntry, autoSpeakQ, bankProg, dueCount, wrongIds, bankChipsHTML, wordRowHTML, ensureBank,
    afterActivity() {
      const st = state; const r = C.tryCheckin(st);
      if (r.checked) {
        A.sfx('correct', { streak: 5 });
        toast('今日打卡成功！连续打卡 ' + st.streak.current + ' 天 · 奖励 +' + r.coins + ' 金币', 'good');
        if (r.graduated) {
          openOverlay(`<div class="modal" style="width:520px;height:280px;text-align:center"><div class="rp-title" style="justify-content:center">${iconTag('trophy')} 结业证书 <small>${esc(W.bankMeta(st.settings.bank).name)}篇</small></div><div class="side-card" style="margin:4px 0;font-size:13px;line-height:1.7">恭喜你完成「${esc(W.bankMeta(st.settings.bank).name)}」词库全部 ${W.bankCount(st.settings.bank)} 词的学习并全部掌握！<br>特发此证，以资鼓励 · 奖励 <b>+100 金币</b> 与结业徽章。</div><div class="row" style="justify-content:center"><button class="btn primary" type="button" data-act="close-modal">收下证书</button></div></div>`, { name: 'confirm' });
          A.sfx('win');
        }
      }
      renderMain();
    },
    playAction: null, playKey: null, focusTick: null, onLeaveFocus: null, handleEscape: null, returnView: null, worldHeroKind: 'char_mage',
    applyTheme,
    get state() { return state; }, get world() { return world; }
  };
  window.App = App;

  function initSplash() {
    const sp = $('splash'); if (!sp) return;
    const quotes = ['每天进步一点点，就已经很棒了。', '坚持背下的每个单词，都会变成你的底气。', '别着急，慢慢来，你比想象中更优秀。', '今天多记一个词，明天就多一分从容。', '每一次认真，都是在为未来积攒光亮。', '温柔地坚持，时间会给你答案。'];
    const q = $('splash-quote'); if (q) q.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    let closed = false;
    const close = () => { if (closed) return; closed = true; sp.classList.add('hide'); setTimeout(() => { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 480); };
    sp.addEventListener('pointerdown', close);
    setTimeout(close, 3000);
  }

  async function boot() {
    initSplash();
    state = C.loadState(); if (!state.settings.theme) state.settings.theme = 'light';
    window.PixelIcons.apply(document);
    try { await W.loadBank(state.settings.bank); } catch (e) { console.error('bank load failed', e); }
    world = new window.PixelWorld($('world')); world.setMode('battle'); applyTheme();
    const aud = state.settings.audio; A.setSettings(aud);
    bindGlobal();
    fitStage();
    go('home');
    syncAudio();
    requestAnimationFrame(loop);
  }
  boot();
})();
