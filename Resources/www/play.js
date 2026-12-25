/* 单词像素岛 v3 — 玩法控制器：学习模式（剧情 RPG）、复习/错词、考试模式、Boss 连战与无尽生存 */
(function () {
  'use strict';
  const A = window.App, C = window.Core, W = window.WORDS, G = window.GameAudio, S = () => A.state;
  let story = null, exam = null, battle = null, review = null, memory = null, cur = null;
  let timers = [];
  function later(fn, ms) { const id = setTimeout(() => { timers = timers.filter((x) => x !== id); fn(); }, ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; stopTyping(); }
  let typingTimer = null, typingState = null;
  function stopTyping() { if (typingTimer) { clearInterval(typingTimer); typingTimer = null; } typingState = null; }
  const rngFor = (seed, k) => C.mulberry32(((seed >>> 0) + (k || 0) * 7919) >>> 0);
  function themeOf(bank) { const b = W.bankById[bank]; return b ? b.theme : 'daily'; }
  function bankName(bank) { return W.bankMeta(bank).name; }
  function monsterColor(kind) { return kind === 'boss' ? '#7c4dd6' : kind === 'slime' || kind === 'slimeGold' ? '#6bcf63' : kind === 'ghost' ? '#b39dff' : kind === 'mushroom' ? '#ff6b6b' : '#8a93b8'; }
  function freshCur(kind, q, extra) {
    return Object.assign({ kind, q, selected: null, elim: [], answered: false, retry: false, feedback: null, revealCorrect: null, hintAvailable: false, freezeAvailable: false, frozen: false, tip: '', tip2: '' }, extra || {});
  }
  function spellWord(q) { const first = q.type === 'spell' ? q.first : ''; return first + q.slots.map((ti) => q.tiles[ti].ch).join(''); }
  function resetSpell(q) { q.slots = []; q.tiles.forEach((t) => { t.used = false; }); }
  function entryOfQ(q) { return W.entryById(q.entryId); }
  function playSfx(name, opts) { if (S().settings.audio.sfxOn) G.sfx(name, opts); }
  function sayCoin(n) { const a = A.iconTag('coin'); return `${a} +${n}`; }

  /* ============================================================
   *  剧情对话（打字机效果）
   * ============================================================ */
  function renderDialogue() {
    const d = story.dialogue, line = d.lines[d.idx], sp = line[0], meta = story.meta;
    const eqChar = C.CHARS.find((c) => c.id === S().equipped.char) || C.CHARS[0];
    const names = { npc: meta.npc.name, hero: eqChar.name || '麻薯法师', boss: meta.bossName };
    const kinds = { npc: meta.npc.kind, hero: eqChar.id === 'char_mage' ? 'hero' : eqChar.id, boss: 'boss' };
    d.speaker = sp; d.full = line[1]; d.shown = 0; d.done = false;
    App.setWorld(themeOf(story.bank), { mode: 'battle', kind: kinds[sp], visible: sp !== 'hero' });
    if (sp === 'hero') A.world.setMood('idle');
    App.setScene(`<div class="plate"><div class="pl-top">${A.iconTag('star')} ${C.esc(meta.region)} <small>第 ${d.idx + 1}/${d.lines.length} 句</small></div><div class="pl-sub">章节目标：${C.esc(C.chapterGoalText(S(), story.bank))}</div></div>`, '');
    App.setPane(`<div class="dlg-wrap"><div class="region-banner">${A.iconTag('map')} ${C.esc(bankName(story.bank))}篇 · ${C.esc(meta.region)} <small>STORY</small></div>
      <div class="dlg-box"><div class="dlg-top">${A.portraitTag(kinds[sp], 96)}<div class="dlg-name">${C.esc(names[sp])}<small>${sp === 'boss' ? 'CHAPTER BOSS' : sp === 'npc' ? 'GUIDE' : 'HERO'}</small></div></div>
        <div class="dlg-text" id="dlg-text"></div>
        <div class="dlg-actions"><button class="btn primary" type="button" data-act="pl-story-next">继续 ▶</button><button class="btn ghost small" type="button" data-act="pl-story-skip">跳过剧情</button><span class="hint">空格 / Enter 继续</span></div></div>
      <div class="story-goal-line"><b>本阶段：</b>${story.phase === 'dialogue' && d.after === 'battle' ? '对话结束后进入剧情战斗（温和模式：答错可重试、不扣血）' : d.after === 'boss' ? 'Boss 战：答对 4 次击败章节 Boss' : d.after === 'learn' ? '对话结束后开始学习今日新词卡片' : '对话结束后结算本关奖励'}</div></div>`);
    startTyping();
  }
  function startTyping() {
    stopTyping(); const d = story.dialogue; if (!d) return;
    typingState = d;
    typingTimer = setInterval(() => {
      if (!story || story.dialogue !== typingState) { stopTyping(); return; }
      d.shown += 2;
      if (d.shown >= d.full.length) { d.shown = d.full.length; d.done = true; stopTyping(); }
      paintDlg();
    }, 24);
    paintDlg();
  }
  function paintDlg() {
    const el = document.getElementById('dlg-text'); const d = story && story.dialogue; if (!el || !d) return;
    el.innerHTML = C.esc(d.full.slice(0, d.shown)) + (d.done ? '' : '<span class="cursor"></span>');
  }
  function startDialogue(lines, after, pre) {
    clearTimers();
    story.phase = 'dialogue'; story.dialogue = { lines, idx: 0, after, pre: pre || null };
    renderDialogue();
  }
  function storyNext() {
    const d = story && story.dialogue; if (!d) return;
    if (!d.done) { d.shown = d.full.length; d.done = true; stopTyping(); paintDlg(); return; }
    d.idx++;
    if (d.idx >= d.lines.length) return finishDialogue(false);
    playSfx('tick'); renderDialogue();
  }
  function finishDialogue(skipped) {
    const d = story.dialogue, after = d.after; stopTyping(); story.dialogue = null;
    if (after === 'learn') return renderStoryLearn();
    if (after === 'battle') return startStoryBattle(false);
    if (after === 'boss') return startStoryBattle(true);
    if (after === 'clearTalk') { if (skipped) return finishStoryClear(); return startDialogue(story.meta.clear, 'clear'); }
    if (after === 'clear') return finishStoryClear();
  }

  /* ============================================================
   *  学习模式（剧情）
   * ============================================================ */
  async function startStory() {
    const st = S(), bank = st.settings.bank;
    await A.ensureBank(bank);
    clearTimers(); stopTyping();
    const meta = C.storyOf(bank), ch = C.chapterOf(st, bank);
    const newQ = C.newQueue(st, bank);
    const batch = newQ.slice(0, Math.min(6, newQ.length));
    story = { bank, meta, chapter: ch, batch, learnIdx: 0, revealed: false, pendingRate: null, tab: 'senses', phase: '', dialogue: null, battle: null, clear: null };
    App.returnView = 'learn'; App.enterFocus('story');
    if (!ch.introSeen) { ch.introSeen = true; C.saveState(); startDialogue(meta.intro, batch.length ? 'learn' : 'battle'); }
    else if (batch.length) renderStoryLearn();
    else startDialogue(meta.preBattle, 'battle');
  }
  function learnScene() {
    A.setWorld(themeOf(story.bank), { mode: 'battle', kind: story.meta.npc.kind, visible: true });
    A.world.setMood('idle');
    const goal = `新词卡片 ${story.learnIdx + 1}/${story.batch.length} · 先认识它，再自评掌握程度（SRS 初始间隔）`;
    A.setScene(`<div class="plate"><div class="pl-top">${A.iconTag('book')} ${C.esc(story.meta.region)} · 新词学习 <small>${story.learnIdx + 1}/${story.batch.length}</small></div><div class="pl-sub">向导「${C.esc(story.meta.npc.name)}」：先看词和音标，回忆意思后再显示答案。</div></div>`,
      `<div class="plate player"><div class="pl-top">${A.iconTag('egg')} 今日新学 ${S().today.new}/${C.dailyNewTarget(S())} <small>金币 ${S().coins}</small></div><div class="pl-sub">${'认识 → 1 天后复习 · 模糊/不认识 → 10 分钟后复习并进入错词本'}</div></div>`);
  }
  function renderStoryLearn() {
    story.phase = 'learn'; story.dialogue = null;
    const entry = story.batch[story.learnIdx];
    if (!entry) return;
    learnScene();
    A.setPane(A.learnCardHTML(entry, story.revealed, story.tab, story.pendingRate));
    if (story.revealed) { const e = entry; A.autoSpeakQ({ entryId: e.id, type: 'en2zh', senseIndex: C.coreSenseIndex(e) }); }
  }
  function storyRate(r) {
    if (!story || story.phase !== 'learn' || !story.revealed) return;
    const entry = story.batch[story.learnIdx]; const res = C.learnRate(entry, r);
    const ch = story.chapter;
    const hatched = C.syncCompanions(S()); const ach = C.checkAchievements(S()); C.saveState();
    playSfx(r === 'know' ? 'correct' : 'select', { streak: 2 });
    window.App.toast((r === 'know' ? '认识' : r === 'fuzzy' ? '模糊' : '不认识') + ' · ' + sayCoin(res.coins) + ' · 下次复习：' + C.SRS.short[res.stage] + (r === 'know' ? '' : ' · 可在错词本强化记忆'), r === 'know' ? 'good' : '');
    hatched.forEach((c) => window.App.toast(`孵化词灵伙伴「${c.name}」！`, 'good'));
    A.updateTop();
    A.afterActivity();
    story.learnIdx++; story.revealed = false; story.pendingRate = null; story.tab = 'senses';
    if (story.learnIdx < story.batch.length) renderStoryLearn();
    else startDialogue(story.meta.preBattle, 'battle');
  }
  let rateGuardUntil = 0;
  function playRate(r) {
    if (!story || story.phase !== 'learn') return;
    const now = Date.now();
    if (now < rateGuardUntil) return;
    if (!story.revealed) {
      rateGuardUntil = now + 300;
      story.revealed = true; story.pendingRate = r; story.tab = 'senses';
      playSfx('select'); renderStoryLearn();
      if (r !== 'know') window.App.toast('先看答案，再点「确认」进入下一词', '');
      return;
    }
    rateGuardUntil = now + 300;
    storyRate(r);
  }

  /* ---- 剧情战斗（温和：答错可重试、不扣血） ---- */
  function startStoryBattle(bossFirst) {
    const st = S(), bank = story.bank, meta = story.meta, ch = story.chapter;
    const due = C.dueWords(st, bank).slice(0, 4), wrong = C.allWrongWords(st, bank).slice(0, 3);
    let pool = [];
    const add = (e) => { if (e && !pool.some((x) => x.id === e.id)) pool.push(e); };
    story.batch.forEach(add); due.forEach(add); wrong.forEach(add);
    if (!pool.length) pool = C.shuffle(W.pool(bank).slice(), C.mulberry32(Date.now() & 0xffff)).slice(0, 8);
    const kinds = ['slime', 'ghost', 'mushroom', 'golem'];
    const enemies = [];
    if (bossFirst) {
      enemies.push({ name: meta.bossName, kind: 'boss', hpLeft: 4, maxHp: 4, boss: true, phase: 1 });
    } else {
      const wMon = wrong.slice(0, 2).map((e) => ({ name: '错词小怪兽 · ' + e.en, kind: C.monsterKindFor(e), hpLeft: 2, maxHp: 2, boss: false, entryId: e.id }));
      enemies.push(...wMon);
      while (enemies.length < 2) enemies.push({ name: ['迷路词灵', '淘气词灵', '贪吃词灵'][enemies.length % 3], kind: kinds[(enemies.length + (story.batch.length || 0)) % 4], hpLeft: 2, maxHp: 2, boss: false });
      if (!ch.cleared) enemies.push({ name: meta.bossName, kind: 'boss', hpLeft: 4, maxHp: 4, boss: true, phase: 1 });
    }
    story.phase = 'battle';
    story.battle = { enemies, ei: 0, pool, rng: C.mulberry32((Date.now() ^ 0x5bd1e995) >>> 0), qi: 0, lastEntry: '', correct: 0, firstTry: 0, retried: 0, coins: 0, combo: 0, maxCombo: 0, feedback: null, ended: false, startedAt: Date.now() };
    A.world.setEnemy(enemies[0].kind, 1, true);
    nextStoryQ();
  }
  function nextStoryQ() {
    const b = story.battle; if (!b || b.ended) return;
    const st = S();
    let entry = null;
    for (let t = 0; t < b.pool.length * 2; t++) { const cand = b.pool[(b.qi + t) % b.pool.length]; if (cand.id !== b.lastEntry) { entry = cand; b.qi = (b.qi + t + 1) % b.pool.length; break; } }
    if (!entry) { entry = b.pool[0]; b.qi++; }
    b.lastEntry = entry.id;
    const w = C.wordOf(st, entry.id);
    const type = C.chooseType('story', entry, w.stage, st.settings.difficulty, b.rng, b.correct + b.retried + 3);
    const q = C.buildQuestion(entry, type, b.rng, {});
    cur = freshCur('story', q, { feedback: null, tip: '答对即可攻击词灵！答错不会扣血，会显示讲解，可再试一次。', tip2: '剧情战斗 · 温和模式：不扣血、不扣进度' });
    renderStoryBattle();
    A.autoSpeakQ(q);
    G.preloadVoice(entry.audio);
  }
  function storyBattleSceneHTML() {
    const b = story.battle, en = b.enemies[b.ei], st = S();
    const hpPct = Math.max(0, en.hpLeft / en.maxHp * 100);
    A.setScene(`<div class="plate ${en.boss ? 'boss' : ''} ${en.boss && en.phase >= 2 ? 'enraged' : ''}"><div class="pl-top">${A.iconTag(en.boss ? 'crown' : 'skull')} ${C.esc(en.name)} ${en.boss && en.phase >= 2 ? '<span class="pill red">狂暴</span>' : ''}<small>${en.boss ? 'BOSS' : '第 ' + (b.ei + 1) + '/' + b.enemies.length + ' 只'}</small></div><div class="hpbar"><i style="width:${hpPct}%"></i></div><div class="pl-sub"><span>还需命中 ${Math.max(0, en.hpLeft)} 次</span><span class="flex-spacer"></span><span>${en.boss ? '阶段 ' + en.phase + '/3' : '错词小怪兽'}</span></div></div>`,
      `<div class="plate player"><div class="pl-top">${A.iconTag('book')} 学习模式 · 温和战斗 <small>金币 +${b.coins}</small></div><div class="pl-sub"><span>${A.iconTag('check')} 已答对 ${b.correct}</span><span>${A.iconTag('fire')} 最高连击 x${b.maxCombo}</span><span class="flex-spacer"></span><span>连续答对 2 次可收服错词小怪兽</span></div></div>`);
  }
  function renderStoryBattle() {
    storyBattleSceneHTML();
    A.setPane(A.quizHTML(cur));
  }
  function storyAnswerChoice(i) {
    const q = cur.q; if (!q || !q.options || cur.answered) return;
    if (cur.elim.includes(i)) return;
    const opt = q.options[i];
    if (opt.correct) { cur.selected = i; storyRule(true, opt.text, false); }
    else storyRule(false, opt.text, true, i);
  }
  function storySubmitSpell() {
    const q = cur.q; if (!q || cur.answered) return;
    const first = q.type === 'spell' ? q.first : '';
    if (q.slots.length !== q.answer.length - first.length) return;
    const word = spellWord(q);
    const ok = word === q.answer;
    if (ok) { storyRule(true, word, false); } else { storyRule(false, word, true, -1); resetSpell(q); }
  }
  function storyRule(correct, chosenText, wrong, idx) {
    const b = story.battle, q = cur.q, entry = entryOfQ(q), sense = entry.senses[q.senseIndex] || entry.senses[0], en = b.enemies[b.ei];
    const retried = cur.retry;
    if (correct) {
      b.correct++; if (!retried) b.firstTry++;
      let coins;
      if (!retried) { const res = C.applyCorrect(entry, 'storyBattle'); coins = res.coins; } else { coins = C.earn(S(), 2); b.retried++; }
      b.coins += coins; b.combo++; b.maxCombo = Math.max(b.maxCombo, b.combo);
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: true, retry: retried, points: coins, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      b.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
      A.world.battleHit({ text: '-' + (q.type === 'cloze' || q.type === 'spell' || q.type === 'listen' ? 2 : 1), crit: b.combo >= 3, color: themeColorOf(story.bank), enemyColor: monsterColor(en.kind) });
      playSfx('correct', { streak: b.combo }); if (b.combo >= 3) playSfx('combo', { streak: b.combo });
      const dmg = 1 + ((q.type === 'cloze' || q.type === 'spell' || q.type === 'listen') && en.boss ? 1 : 0);
      en.hpLeft -= dmg;
      if (en.boss) { const ph = en.hpLeft <= 1 ? 3 : en.hpLeft <= 2 ? 2 : 1; if (ph > en.phase) { en.phase = ph; window.App.toast('Boss 狂暴！进入阶段 ' + ph, 'bad'); playSfx('combo', { streak: 8 }); } A.world.setEnemy('boss', en.phase, true); }
      renderStoryBattle();
      const st = S(); const hatched = C.syncCompanions(st); const ach = C.checkAchievements(st); C.saveState();
      hatched.forEach((c) => window.App.toast(`孵化词灵伙伴「${c.name}」！`, 'good'));
      if (en.hpLeft <= 0) {
        const killCoins = en.boss ? 20 : 5; b.coins += killCoins;
        A.world.enemyDie({ text: '+' + killCoins, color: monsterColor(en.kind) }); playSfx('poof');
        later(() => storyAfterKill(), 720);
      } else {
        later(() => { if (story && story.battle === b) nextStoryQ(); }, 620);
      }
    } else {
      if (!cur.retry) { C.applyWrong(entry, 'story'); cur.retry = true; C.saveState(); }
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: false, retryable: true, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      b.feedback = fb; cur.feedback = fb; if (idx >= 0) { cur.elim.push(idx); cur.selected = idx; }
      playSfx('wrong');
      window.App.toast('没关系，看看解析再试一次！', '');
      renderStoryBattle();
    }
  }
  function themeColorOf(bank) { const b = W.bankById[bank]; return b ? b.color : '#5ee6c8'; }
  function storyAfterKill() {
    const b = story.battle, en = b.enemies[b.ei], st = S(), ch = story.chapter;
    if (en.boss) {
      // Boss 被击败
      A.world.setEnemy('hero', 1, false);
      if (!ch.cleared) return startDialogue(story.meta.bossWin, 'clearTalk');
      return finishStoryClear();
    }
    b.ei++;
    if (b.ei >= b.enemies.length) return finishStoryClear();
    const nx = b.enemies[b.ei];
    if (nx.boss) return startDialogue(story.meta.bossIntro, 'boss');
    A.world.setEnemy(nx.kind, 1, true);
    window.App.toast('又有词灵出现了：' + nx.name);
    later(() => { if (story && story.battle === b) nextStoryQ(); }, 450);
  }
  function finishStoryClear() {
    clearTimers();
    const st = S(), b = story.battle, ch = story.chapter, meta = story.meta;
    const firstClear = !ch.cleared;
    ch.cleared = true; ch.clears = (ch.clears || 0) + 1; ch.introSeen = true;
    let base = b.coins + (firstClear ? 60 : 15);
    const double = st.items.double > 0; if (double) { st.items.double--; base *= 2; }
    const total = C.earn(st, base);
    const unlock = firstClear ? C.grantStoryUnlocks(st, story.bank) : [];
    if (firstClear) { C.addClear(); st.flags['frag_' + story.bank] = meta.fragment; }
    const hatched = C.syncCompanions(st); const newly = C.checkAchievements(st);
    C.saveState();
    story.clear = { firstClear, battleCoins: b.coins, bonus: firstClear ? 60 : 15, double, total, unlock, hatched, newly, fragment: firstClear ? meta.fragment : '' };
    story.phase = 'clear';
    A.afterActivity();
    A.setWorld(themeOf(story.bank), { mode: 'battle', kind: story.meta.npc.kind, visible: true }); A.world.setMood('happy');
    playSfx('win');
    renderStoryClear();
    A.updateTop();
  }
  function renderStoryClear() {
    const s = story.clear, meta = story.meta, st = S();
    const left = C.newQueue(st, story.bank).length;
    A.setScene(`<div class="plate"><div class="pl-top">${A.iconTag('crown')} ${C.esc(meta.region)} · 章节结算 <small>${s.firstClear ? 'FIRST CLEAR' : 'REPLAY'}</small></div><div class="pl-sub">${s.firstClear ? '章节已通关！新区域与剧情碎片已记录。' : '复习战完成，继续巩固吧！'}</div></div>`, `<div class="plate player"><div class="pl-top">${A.iconTag('coin')} 金币 ${st.coins} <small>已掌握 ${C.masteredTotal(st)} 词</small></div><div class="pl-sub">今日通关 ${st.today.clears} 次 · 连续打卡 ${st.streak.current} 天</div></div>`);
    A.setPane(`<div class="reward-panel"><div class="rp-title">${s.firstClear ? 'STAGE CLEAR!' : 'REVIEW CLEAR!'}</div><div class="rp-sub">${C.esc(bankName(story.bank))}篇 · ${C.esc(meta.region)} ${s.firstClear ? '通关成功' : '复习完成'}</div>
      <div class="rp-line">战斗金币 +${s.battleCoins} · ${s.firstClear ? '首通奖励 +60' : '复习奖励 +15'}${s.double ? ' · 双倍金币卡 ×2' : ''}<br>正确率 ${Math.round((story.battle.firstTry / Math.max(1, story.battle.firstTry + story.battle.retried)) * 100)}% · 最高连击 x${story.battle.maxCombo} · 首次答对 ${story.battle.firstTry} 题</div>
      <div class="rp-coins">${sayCoin(s.total)} 金币</div>
      ${s.unlock.length ? s.unlock.map((u) => `<div class="rp-unlock">${A.iconTag('star')} 解锁：${C.esc(u.name)}${u.kind === 'permanent' ? '（永久技能）' : ''}</div>`).join('') : ''}
      ${s.hatched.length ? `<div class="rp-unlock">${A.iconTag('egg')} 孵化词灵伙伴：${s.hatched.map((c) => C.esc(c.name)).join('、')}</div>` : ''}
      ${s.newly.length ? `<div class="rp-unlock">${A.iconTag('trophy')} 成就达成：${s.newly.map((a) => C.esc(a.name)).join('、')}</div>` : ''}
      ${s.fragment ? `<div class="rp-frag">${A.iconTag('book')} 获得剧情碎片：${C.esc(s.fragment)}</div>` : ''}
      ${s.firstClear && story.bank === 'primary' ? `<div class="rp-frag">${A.iconTag('egg')} 解锁区域：青柠学园（可在首页切换词库继续冒险）</div>` : ''}
      <div class="row" style="margin-top:2px"><button class="btn primary" type="button" data-act="pl-story-home">返回章节 ${A.iconTag('arrow')}</button>${left ? `<button class="btn teal" type="button" data-act="pl-story-again">继续学习（还剩 ${left} 词）</button>` : `<button class="btn ghost" type="button" data-act="pl-story-again">再战一次（复习）</button>`}<button class="btn ghost" type="button" data-act="go-exam-from-story">去考试模式</button></div></div>`);
  }

  /* ============================================================
   *  复习 / 错词重练
   * ============================================================ */
  async function startReview(kind) {
    const st = S(), bank = st.settings.bank; await A.ensureBank(bank);
    clearTimers();
    const due = C.dueWords(st, bank), wrong = C.allWrongWords(st, bank);
    const list = (kind === 'due' ? due : wrong).slice(0, kind === 'due' ? 20 : 15);
    if (!list.length) { window.App.toast(kind === 'due' ? '今天没有到期复习词，去学习新词吧！' : '错词本是空的，太棒了！', ''); return; }
    review = { kind: kind === 'due' ? 'review' : 'wrongReview', entries: list.map((e) => e.id), idx: 0, correct: 0, wrong: 0, firstTry: 0, retried: 0, coins: 0, seed: (Date.now() ^ 0x9e3779b9) >>> 0, feedback: null, ended: false };
    cur = null;
    App.returnView = 'learn'; App.enterFocus('review');
    nextReview();
  }
  function nextReview() {
    const r = review; if (!r || r.ended) return;
    if (r.idx >= r.entries.length) return finishReview();
    const st = S(), entry = W.entryById(r.entries[r.idx]); if (!entry) { r.idx++; return nextReview(); }
    const w = C.wordOf(st, entry.id);
    const rng = rngFor(r.seed, r.idx + 1);
    const type = C.chooseType(r.kind, entry, w.stage, st.settings.difficulty, rng, r.idx);
    const q = C.buildQuestion(entry, type, rng, {});
    const mode = r.kind === 'review' ? '温和复习：答错会降级并重新安排 10 分钟后复习，但可再试一次理解' : '错词重练：连续答对 2 次即可收服并移出错词本';
    cur = freshCur(r.kind, q, { feedback: r.feedback, tip: `第 ${r.idx + 1}/${r.entries.length} 题 · ${C.SRS.names[w.stage]}`, tip2: mode });
    const mk = r.kind === 'review' ? (w.stage >= 4 ? 'slimeGold' : w.stage >= 2 ? 'ghost' : 'slime') : C.monsterKindFor(entry);
    A.setWorld(themeOf(st.settings.bank), { mode: 'battle', kind: mk, visible: true });
    A.setScene(`<div class="plate"><div class="pl-top">${A.iconTag(r.kind === 'review' ? 'refresh' : 'skull')} ${r.kind === 'review' ? '到期复习' : '错词重练'} <small>${r.idx + 1}/${r.entries.length}</small></div><div class="hpbar"><i style="width:${Math.round(r.idx / r.entries.length * 100)}%"></i></div><div class="pl-sub"><span>${r.kind === 'review' ? '答对：间隔升级（10分→1天→3天→7天→15天→掌握）' : '答对：小怪兽亲密度 +1（2 次收服）'}</span></div></div>`,
      `<div class="plate player"><div class="pl-top">${A.iconTag('check')} 已答对 ${r.correct} <small>连对 ${r.firstTry}</small></div><div class="pl-sub"><span>${A.iconTag('coin')} 本组 +${r.coins}</span><span>${A.iconTag('fire')} 再次答对不重复升降级</span></div></div>`);
    A.setPane(A.quizHTML(cur));
    A.autoSpeakQ(q); G.preloadVoice(entry.audio);
  }
  function reviewAnswer(i) {
    const q = cur.q; if (!q || !q.options || cur.answered) return; if (cur.elim.includes(i)) return;
    const opt = q.options[i]; reviewJudge(opt.correct, opt.text, i);
  }
  function reviewSubmitSpell() {
    const q = cur.q; if (!q || cur.answered) return;
    const first = q.type === 'spell' ? q.first : ''; if (q.slots.length !== q.answer.length - first.length) return;
    const word = spellWord(q); const ok = word === q.answer;
    if (!ok) resetSpell(q);
    reviewJudge(ok, word, -1);
  }
  function reviewJudge(correct, chosenText, idx) {
    const r = review, q = cur.q, entry = entryOfQ(q), st = S();
    if (correct) {
      const retried = cur.retry; let coins = 0, gained = null;
      if (!retried) { gained = C.applyCorrect(entry, r.kind); coins = gained.coins; r.firstTry++; } else { coins = C.earn(S(), 2); r.retried++; }
      r.correct++; r.coins += coins;
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: true, retry: retried, points: coins, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      r.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
      A.world.battleHit({ text: '+' + coins, color: themeColorOf(st.settings.bank), enemyColor: monsterColor(A.world.enemyKind) }); playSfx('correct', { streak: 2 });
      if (gained && gained.mastered) { window.App.toast(`掌握「${entry.en}」！`, 'good'); playSfx('combo', { streak: 6 }); }
      if (st.words[entry.id] && st.words[entry.id].captured && r.kind === 'wrongReview') window.App.toast(`已收服错词小怪兽「${entry.en}」！`, 'good');
      if (gained && gained.mastered) C.syncCompanions(st); C.checkAchievements(st); C.saveState();
      renderCurrentReview(); A.updateTop(); A.afterActivity();
      later(() => { r.idx++; nextReview(); }, 720);
    } else {
      if (!cur.retry) { C.applyWrong(entry, r.kind === 'review' ? 'review' : 'wrongPractice'); r.wrong++; C.saveState(); cur.retry = true; }
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: false, retryable: true, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      r.feedback = fb; cur.feedback = fb; if (idx >= 0) { cur.elim.push(idx); cur.selected = idx; }
      playSfx('wrong'); A.world.playerHit({ text: r.kind === 'review' ? '降级' : '再想想', color: '#ff8fab' });
      renderCurrentReview();
    }
  }
  function renderCurrentReview() {
    const r = review; if (!r) return;
    A.setScene(`<div class="plate"><div class="pl-top">${A.iconTag(r.kind === 'review' ? 'refresh' : 'skull')} ${r.kind === 'review' ? '到期复习' : '错词重练'} <small>${Math.min(r.idx + 1, r.entries.length)}/${r.entries.length}</small></div><div class="hpbar"><i style="width:${Math.round(r.idx / r.entries.length * 100)}%"></i></div><div class="pl-sub"><span>${r.kind === 'review' ? '答对：间隔升级' : '连续答对 2 次收服'}</span><span class="flex-spacer"></span><span>答对 ${r.correct} · 已得 ${r.coins} 金币</span></div></div>`,
      `<div class="plate player"><div class="pl-top">${A.iconTag('book')} 学习模式 · ${r.kind === 'review' ? 'SRS 到期复习' : '错词本重练'} <small>${r.kind === 'review' ? '间隔：10分→1天→3天→7天→15天→掌握' : '答错会重新讲解，可再试'}</small></div><div class="pl-sub"><span>${A.iconTag('fire')} 第一次答对才升级间隔</span><span class="flex-spacer"></span><span>${A.iconTag('coin')} 金币 ${S().coins}</span></div></div>`);
    A.setPane(A.quizHTML(cur));
  }
  function finishReview() {
    const r = review; r.ended = true; clearTimers();
    const st = S(); C.syncCompanions(st); C.checkAchievements(st); C.saveState(); A.updateTop();
    playSfx('win');
    A.setScene(`<div class="plate"><div class="pl-top">${A.iconTag('check')} ${r.kind === 'review' ? '复习完成' : '错词重练完成'} <small>COMPLETE</small></div><div class="pl-sub">共 ${r.entries.length} 词 · 答对 ${r.correct} 次 · 获得 ${r.coins} 金币</div></div>`, '');
    A.setPane(`<div class="reward-panel"><div class="rp-title">${r.kind === 'review' ? 'REVIEW DONE!' : 'WRONG BOOK CLEAR!'}</div><div class="rp-sub">${r.kind === 'review' ? '到期复习已完成，间隔已按掌握情况更新' : '错词重练完成，连续答对 2 次的词已收服'}</div><div class="rp-line">首次答对 ${r.firstTry} 题 · 提示后答对 ${r.retried} 题 · 仍需巩固 ${r.wrong} 题<br>今日已复习 ${st.today.review} 词 · 今日正确率 ${st.today.attempts ? Math.round(st.today.correct / st.today.attempts * 100) : 0}% · 已掌握 ${C.masteredTotal(st)} 词</div><div class="rp-coins">${sayCoin(r.coins)} 金币</div><div class="row"><button class="btn primary" type="button" data-act="pl-exit">返回学习中心 ${A.iconTag('arrow')}</button><button class="btn ghost" type="button" data-act="go" data-view="stats">查看统计</button></div></div>`);
  }

  /* ---- 强化记忆（错词/不认识词的记忆巩固：记忆卡 → 自测 → 记错的词稍后重考） ---- */
  let memGuardUntil = 0;
  async function startMemory() {
    const st = S(), bank = st.settings.bank; await A.ensureBank(bank);
    clearTimers();
    const wrong = C.allWrongWords(st, bank).slice(0, 8);
    if (!wrong.length) { window.App.toast('错词本是空的，暂时不需要强化记忆', ''); return; }
    const steps = [];
    for (const e of wrong) { steps.push({ id: e.id, kind: 'study' }); steps.push({ id: e.id, kind: 'quiz' }); }
    memory = { steps, idx: 0, phase: 'study', step: steps[0], correct: 0, wrong: 0, firstTry: 0, coins: 0, repeats: {}, ended: false, seed: (Date.now() ^ 0x7f4a7c15) >>> 0, totalWords: wrong.length, startedAt: Date.now() };
    cur = null; App.returnView = 'learn'; App.enterFocus('memory');
    renderMemoryStep();
    if (!st.settings.memoryIntroOff && A.openMemoryIntro) A.openMemoryIntro(false);
  }
  function renderMemoryStep(keepCur) {
    const m = memory; if (!m || m.ended) return;
    if (m.idx >= m.steps.length) return finishMemory();
    const st = S(), step = m.steps[m.idx]; const entry = W.entryById(step.id);
    if (!entry) { m.idx++; return renderMemoryStep(); }
    m.step = step; m.phase = step.kind;
    A.setWorld(themeOf(st.settings.bank), { mode: 'battle', kind: C.monsterKindFor(entry), visible: true });
    const top = `<div class="plate"><div class="pl-top">${A.iconTag('book')} 强化记忆 <small>${m.idx + 1}/${m.steps.length}</small><span class="flex-spacer"></span><button class="mini-btn mem-help-btn" type="button" data-act="memory-help">${A.iconTag('note')}说明</button></div><div class="hpbar"><i style="width:${Math.round(m.idx / Math.max(1, m.steps.length) * 100)}%"></i></div><div class="pl-sub"><span>${step.kind === 'study' ? (step.relearn ? '再记一遍：看词、听发音、读例句' : '记忆卡：看词、听发音、读例句') : '强化自测：回忆刚才的单词'}</span></div></div>`;
    const bot = `<div class="plate player"><div class="pl-top">${A.iconTag('check')} 答对 ${m.correct} <small>金币 +${m.coins}</small></div><div class="pl-sub"><span>${A.iconTag('fire')} 记错的词会稍后重考一次</span><span class="flex-spacer"></span><span>共 ${m.totalWords} 个错词</span></div></div>`;
    A.setScene(top, bot);
    if (step.kind === 'study') {
      cur = null;
      A.setPane(A.memoryCardHTML(entry, m));
      A.speakEntry(entry, C.coreSenseIndex(entry), false, null);
      return;
    }
    if (!keepCur || !cur || !cur.q || cur.q.entryId !== entry.id) {
      m.feedback = null;
      const w = C.wordOf(st, entry.id);
      const rng = rngFor(m.seed, m.idx + 1);
      const type = C.chooseType('wrongPractice', entry, w.stage, st.settings.difficulty, rng, m.idx);
      const q = C.buildQuestion(entry, type, rng, {});
      cur = freshCur('memory', q, { feedback: null, tip: `强化自测 ${m.idx + 1}/${m.steps.length} · 答错会立即显示答案并安排重考`, tip2: '答对 +3 金币 · 连续答对 2 次可收服错词小怪兽' });
      A.autoSpeakQ(q); G.preloadVoice(entry.audio);
    }
    A.setPane(A.quizHTML(cur));
  }
  function memoryChoice(i) {
    const q = cur && cur.q; if (!q || !q.options || cur.answered || cur.elim.includes(i)) return;
    const opt = q.options[i]; memoryJudge(opt.correct, opt.text, i);
  }
  function memorySubmitSpell() {
    const q = cur && cur.q; if (!q || cur.answered) return;
    const first = q.type === 'spell' ? q.first : '';
    if (q.slots.length !== q.answer.length - first.length) return;
    const word = spellWord(q); const ok = word === q.answer;
    if (!ok) resetSpell(q);
    memoryJudge(ok, word, -1);
  }
  function memoryJudge(correct, chosenText, idx) {
    const m = memory, q = cur && cur.q, entry = q && entryOfQ(q), st = S();
    if (!m || m.ended || !q || !entry || cur.answered) return;
    if (correct) {
      const gained = C.applyCorrect(entry, 'wrongPractice');
      const coins = (gained && gained.coins) || 0; m.correct++; m.coins += coins; m.firstTry++;
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: true, points: coins, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      m.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
      playSfx('correct', { streak: 2 });
      if (gained && gained.mastered) window.App.toast(`掌握「${entry.en}」！`, 'good');
      if (st.words[entry.id] && st.words[entry.id].captured) window.App.toast(`已收服错词小怪兽「${entry.en}」！`, 'good');
      C.syncCompanions(st); C.checkAchievements(st); C.saveState(); A.updateTop(); A.afterActivity();
      renderMemoryStep(true);
      later(() => { if (memory === m && !m.ended) { m.idx++; renderMemoryStep(); } }, 950);
    } else {
      C.applyWrong(entry, 'wrongPractice'); m.wrong++;
      const reps = m.repeats[entry.id] || 0;
      if (reps < 1) { m.repeats[entry.id] = reps + 1; m.steps.push({ id: entry.id, kind: 'study', relearn: true }, { id: entry.id, kind: 'quiz', relearn: true }); window.App.toast('已记住这次错误，稍后再考一次', ''); }
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: false, retryable: false, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      m.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
      playSfx('wrong');
      C.saveState(); A.updateTop(); A.afterActivity();
      renderMemoryStep(true);
      later(() => { if (memory === m && !m.ended) { m.idx++; renderMemoryStep(); } }, 2100);
    }
  }
  function finishMemory() {
    const m = memory; if (!m || m.ended) return; m.ended = true; clearTimers(); cur = null;
    const st = S(); C.syncCompanions(st); C.checkAchievements(st); C.saveState(); A.updateTop(); A.afterActivity();
    playSfx('win');
    A.setWorld(themeOf(st.settings.bank), { mode: 'battle', kind: 'slime', visible: true });
    A.setScene(`<div class="plate"><div class="pl-top">${A.iconTag('check')} 强化记忆完成 <small>COMPLETE</small></div><div class="pl-sub">共强化 ${m.totalWords} 个错词 · 答对 ${m.correct} 次 · 记错重考 ${m.wrong} 次</div></div>`, '');
    A.setPane(`<div class="reward-panel"><div class="rp-title">MEMORY BOOST!</div><div class="rp-sub">看一遍、听一遍、再测一遍，记住的词会越来越牢。</div><div class="rp-line">答对 ${m.correct} 次 · 获得 ${m.coins} 金币 · 错词本还剩 ${C.allWrongWords(S(), S().settings.bank).length} 词<br>连续答对 2 次还能收服错词小怪兽</div><div class="rp-coins">${sayCoin(m.coins)} 金币</div><div class="row"><button class="btn primary" type="button" data-act="pl-exit">返回学习中心 ${A.iconTag('arrow')}</button><button class="btn ghost" type="button" data-act="start-memory">再强化一轮</button><button class="btn ghost" type="button" data-act="go" data-view="stats">查看统计</button></div></div>`);
  }

  /* ============================================================
   *  考试模式
   * ============================================================ */
  async function startExam(mode) {
    const st = S(), bank = st.settings.bank; await A.ensureBank(bank);
    if (mode === 'bossRush' || mode === 'endless') return startBattle(mode);
    clearTimers();
    const diff = st.settings.difficulty;
    const seed = ((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
    const { cfg, questions } = C.makeExamQuestions(mode, bank, diff, seed);
    const lo = C.loadout(st);
    if (cfg.timeMs && lo.examTimeBonusMs) cfg.timeMs += lo.examTimeBonusMs;
    const potion = st.items.shield > 0; if (potion) st.items.shield--;
    const shield = (potion ? 25 : 0) + (lo.companion && lo.companion.id === 'shroom' ? 12 : 0);
    const hearts = cfg.hearts ? (cfg.hearts + (lo.char.extraHeart || 0)) : 0;
    exam = {
      mode, bank, diff, cfg, lo, questions, idx: 0, correct: 0, wrong: 0, answered: 0, combo: 0, maxCombo: 0, score: 0,
      hearts, maxHearts: hearts, shield, timeLimit: cfg.timeMs || 0, timeLeft: cfg.timeMs || 0, frozenUntil: 0, records: [], feedback: null,
      double: st.items.double > 0, potion, revive: st.items.revive > 0, reviveUsed: false, seed, startedAt: Date.now(), ended: false, submitReason: ''
    };
    cur = null;
    App.returnView = 'exam'; App.enterFocus('exam');
    A.setWorld(themeOf(bank), { mode: 'battle', kind: bank === 'ielts' ? 'boss' : 'ghost', visible: true });
    C.saveState();
    nextExamQ();
  }
  function examTypeBonus(type) { return ({ en2zh: 0, zh2en: 2, listen: 4, cloze: 4, spell: 6, form: 4, formWrite: 6 })[type] || 0; }
  function nextExamQ() {
    const e = exam; if (!e || e.ended) return;
    if (e.idx >= e.questions.length) return finishExam('done');
    const q = e.questions[e.idx];
    const hasHint = true;
    cur = freshCur('exam', q, { feedback: null, hintAvailable: true, freezeAvailable: true, frozen: Date.now() < e.frozenUntil, tip: `第 ${e.idx + 1}/${e.questions.length} 题 · ${C.TYPE_LABEL[q.type]}`, tip2: '答对得分并连击；答错扣 1 颗心（护盾可抵挡）。点「交卷」可提前结束。' });
    e.qStart = performance.now();
    renderExam();
    A.autoSpeakQ(q); G.preloadVoice(entryOfQ(q).audio);
  }
  function renderExam() {
    const e = exam, q = cur.q, lo = e.lo, en = entryOfQ(q);
    const warn = e.cfg.timeMs && e.timeLeft <= 15000;
    A.setScene(`<div class="plate ${warn ? 'boss enraged' : ''}"><div class="pl-top">${A.iconTag('note')} ${C.esc(examModeName(e.mode))} · ${C.esc(bankName(e.bank))} <small id="exam-timer">${e.cfg.timeMs ? C.fmtTime(e.timeLeft) : '∞'}</small></div><div class="pl-sub"><span>第 ${Math.min(e.idx + 1, e.questions.length)}/${e.questions.length} 题</span><span>${A.iconTag('check')} 正确 ${e.correct}</span><span>${A.iconTag('fire')} 连击 x${e.combo}</span><span class="flex-spacer"></span><span class="pill gold">得分 ${e.score}</span></div></div>`,
      `<div class="plate player"><div class="pl-top">${A.iconTag('hero')} ${C.esc(lo.char.name)} · ${C.esc(lo.weapon.name)} <small>${e.hearts ? '♥'.repeat(e.hearts) + '♡'.repeat(Math.max(0, e.maxHearts - e.hearts)) : '限时冲刺'}</small></div><div class="pl-sub">${e.shield ? `<span class="pill teal">护盾 ${e.shield}</span>` : ''}<span>装备加成 +${lo.examAdd} 分/题</span>${lo.listenBonus ? `<span>听/拼 +${lo.listenBonus}</span>` : ''}${e.double ? '<span class="pill gold">双倍金币卡</span>' : ''}${e.frozen ? '<span class="pill teal">时停中</span>' : ''}<span class="flex-spacer"></span><button class="mini-btn" type="button" data-act="pl-exam-submit">交卷</button></div></div>`);
    A.setPane(A.quizHTML(cur));
  }
  function examModeName(id) { const m = C.EXAM_MODES.find((x) => x.id === id); return m ? m.name : id; }
  function examChoice(i) {
    const q = cur.q; if (!q || !q.options || cur.answered) return; if (cur.elim.includes(i)) return;
    examJudge(q.options[i].correct, q.options[i].text, i);
  }
  function examSubmitSpell() {
    const q = cur.q; if (!q || cur.answered) return;
    const first = q.type === 'spell' ? q.first : ''; if (q.slots.length !== q.answer.length - first.length) return;
    examJudge(spellWord(q) === q.answer, spellWord(q), -1);
  }
  function examJudge(correct, chosenText, idx) {
    const e = exam, q = cur.q, st = S(), entry = entryOfQ(q), sense = entry.senses[q.senseIndex] || entry.senses[0], lo = e.lo;
    if (cur.answered) return;
    const timeMs = e.timeMs || (performance.now() - e.qStart);
    const rec = { entryId: entry.id, type: q.type, senseIndex: q.senseIndex, correct, chosen: chosenText, timeMs, prompt: q.promptText, options: q.options ? q.options.map((o) => o.text) : null, correctText: q.answerText, rule: q.rule, formLabel: q.form ? q.form.label : '', baseEn: q.baseEn || '' };
    e.records.push(rec); e.answered++; e.feedback = null;
    let fb;
    if (correct) {
      e.combo++; e.maxCombo = Math.max(e.maxCombo, e.combo);
      const comboBonus = Math.min(e.combo - 1, 10) * 2;
      const typeBonus = examTypeBonus(q.type);
      const scholar = ['listen', 'spell', 'form', 'formWrite'].includes(q.type) ? lo.listenBonus : 0;
      const fast = (timeMs <= 4000 && lo.fastBonus) ? lo.fastBonus : 0;
      const pts = 10 + comboBonus + typeBonus + lo.examAdd + scholar + fast;
      e.score += pts; e.correct++;
      fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: true, points: pts, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      C.recordExamAnswer(entry, true); C.applyCorrect(entry, 'exam');
      A.world.battleHit({ text: '+' + pts, crit: e.combo >= 5, ult: e.combo >= 10, color: themeColorOf(e.bank), enemyColor: monsterColor(A.world.enemyKind) });
      playSfx('correct', { streak: e.combo }); if (e.combo >= 3) playSfx('combo', { streak: e.combo });
    } else {
      const keep = st.permanents.comboCharm ? Math.floor(e.combo * 0.5) : (lo.companion && lo.companion.id === 'rocky' ? Math.floor(e.combo * 0.35) : 0);
      e.combo = keep; e.wrong++;
      let blocked = false;
      if (e.cfg.penaltyMs) { e.timeLeft = Math.max(0, e.timeLeft - e.cfg.penaltyMs); }
      else if (e.hearts) { if (e.shield > 0) { e.shield--; blocked = true; } else e.hearts--; }
      fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: false, rule: q.rule, formLabel: q.form ? q.form.label : '', kind: blocked ? 'blocked' : 'wrong' };
      C.recordExamAnswer(entry, false); C.applyWrong(entry, 'exam');
      A.world.playerHit({ text: blocked ? '护盾抵挡!' : (e.cfg.penaltyMs ? '-' + Math.round(e.cfg.penaltyMs / 1000) + 's' : '-1♥') });
      playSfx('wrong'); playSfx('hit');
    }
    e.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
    C.saveState(); A.updateTop();
    // 终局判断
    let endReason = '';
    if (e.hearts && e.hearts <= 0) endReason = 'hearts';
    else if (e.cfg.penaltyMs && e.timeLeft <= 0) endReason = 'time';
    else if (e.idx + 1 >= e.questions.length) endReason = 'done';
    if (endReason) {
      if (endReason === 'hearts' && e.revive > 0 && !e.reviveUsed) {
        e.reviveUsed = true; e.revive--; e.hearts = 1; st.items.revive = Math.max(0, st.items.revive - 1); e.shield += 10;
        window.App.toast('复活羽毛发动！恢复 1 颗心', 'good'); C.saveState();
        renderExam(); e.idx++; later(nextExamQ, 650); return;
      }
      renderExam();
      later(() => finishExam(endReason), 760);
    } else {
      renderExam();
      later(() => { if (exam === e && !e.ended) { e.idx++; nextExamQ(); } }, 700);
    }
  }
  function examTimeUp() {
    if (!exam || exam.ended) return;
    const e = exam;
    if (e.revive > 0 && !e.reviveUsed) { e.reviveUsed = true; e.revive--; e.timeLeft = 20000; S().items.revive = Math.max(0, S().items.revive - 1); window.App.toast('复活羽毛发动！时间 +20 秒', 'good'); return; }
    finishExam('time');
  }
  function examHint() {
    const e = exam, st = S(); if (!e || !cur || cur.answered || st.items.hint <= 0) return;
    const q = cur.q;
    if (q.options) {
      const wrongs = q.options.map((o, i) => i).filter((i) => !q.options[i].correct && !cur.elim.includes(i));
      if (wrongs.length < 1) return;
      const rng = C.mulberry32((Date.now() & 0xffff) + 17); C.shuffle(wrongs, rng); const pick = wrongs.slice(0, 2); cur.elim.push(...pick);
    } else if (q.tiles) {
      const first = q.type === 'spell' ? q.first : '';
      const needIdx = q.slots.length; const neededChar = q.answer[first.length + needIdx];
      const ti = q.tiles.findIndex((t) => !t.used && t.ch === neededChar);
      if (ti < 0) return; q.tiles[ti].used = true; q.slots.push(ti);
    } else return;
    st.items.hint--; C.saveState(); playSfx('tick'); window.App.toast('已使用排除器：' + (q.options ? '排除 2 个错误选项' : '揭示一个字母'), '');
    renderExam();
  }
  function examFreeze() {
    const e = exam, st = S(); if (!e || !cur || cur.answered || st.items.freeze <= 0 || cur.frozen) return;
    st.items.freeze--; e.frozenUntil = Date.now() + 8000; cur.frozen = true; C.saveState(); playSfx('select'); window.App.toast('时停沙漏：倒计时暂停 8 秒', 'good'); renderExam();
  }
  function finishExam(reason) {
    const e = exam; if (!e || e.ended) return;
    e.ended = true; clearTimers(); stopTyping();
    const st = S(), lo = e.lo, total = e.records.length, correct = e.correct;
    const accuracy = total ? correct / total : 0;
    const accGoal = Math.max(0, Math.round(Number(st.settings.examAccuracyGoal) || 0));
    const accGoalOk = accGoal > 0 ? Math.round(accuracy * 100) >= accGoal : null;
    const grade = accuracy >= 0.92 ? 'S' : accuracy >= 0.82 ? 'A' : accuracy >= 0.70 ? 'B' : 'C';
    const timeUsedMs = e.cfg.timeMs ? Math.min(e.cfg.timeMs, Math.max(0, e.cfg.timeMs - Math.max(0, e.timeLeft))) : (Date.now() - e.startedAt);
    const gradeBonus = { S: 80, A: 50, B: 30, C: 10 }[grade];
    let baseCoins = correct * 2 + gradeBonus + Math.min(e.maxCombo, 20);
    const doubled = e.double && st.items.double > 0;
    if (doubled) { st.items.double--; baseCoins *= 2; }
    const coins = C.earn(st, baseCoins);
    const passed = total >= Math.max(5, Math.floor(e.questions.length * 0.8)) && accuracy >= 0.6 && reason !== 'quit';
    if (passed) C.addClear();
    const wrongRecs = e.records.filter((r) => !r.correct);
    const weak = []; const seenW = new Set();
    for (const r of wrongRecs) { if (seenW.has(r.entryId)) continue; seenW.add(r.entryId); const en = W.entryById(r.entryId); if (en) weak.push({ en: en.en, zh: (en.senses[r.senseIndex] || en.senses[0]).zh }); }
    const hist = { mode: e.mode, bank: e.bank, bankName: bankName(e.bank), difficulty: e.diff, score: e.score, accuracy, grade, correct, total, timeUsedMs, at: Date.now(), coins, doubled, reason, weak, accGoal, accGoalOk };
    st.exam.history.unshift(hist); if (st.exam.history.length > 40) st.exam.history.length = 40;
    const bestKey = e.bank + '|' + e.mode + '|' + e.diff;
    if (!st.exam.best[bestKey] || st.exam.best[bestKey].score < e.score) st.exam.best[bestKey] = { score: e.score, grade, accuracy, at: Date.now() };
    const hatched = C.syncCompanions(st); const newly = C.checkAchievements(st);
    C.saveState(); A.updateTop(); A.afterActivity();
    playSfx(grade === 'S' || grade === 'A' ? 'win' : 'lose');
    showExamReport(hist, e, { gradeBonus, hatched, newly, passed, reason, doubled, baseCoins, coins });
  }
  function showExamReport(h, e, extra) {
    const st = S();
    const recRows = e.records.map((r, i) => {
      const entry = W.entryById(r.entryId); if (!entry) return '';
      const sense = entry.senses[r.senseIndex] || entry.senses[0];
      const typeL = C.TYPE_LABEL[r.type] || r.type;
      let line = '';
      if (r.type === 'form' || r.type === 'formWrite') line = `你的答案：<b>${C.esc(r.chosen || '未作答')}</b> · 正确：<b>${C.esc(r.correctText)}</b>（${C.esc(entry.en)} 的${C.esc(r.formLabel)}）`;
      else if (r.type === 'cloze') line = `${C.esc(r.prompt || '')} → <b>${C.esc(r.correctText)}</b>${r.correct ? '' : `（你选：${C.esc(r.chosen || '未作答')}）`}`;
      else if (r.type === 'listen') line = `听音：正确 <b>${C.esc(r.correctText)}</b>${r.correct ? '' : `（你选：${C.esc(r.chosen || '未作答')}）`}`;
      else line = `${C.esc(r.correctText === entry.en ? entry.zh : entry.en)} → <b>${C.esc(r.correctText)}</b>${r.correct ? '' : `（你选：${C.esc(r.chosen || '未作答')}）`}`;
      return `<div class="rq ${r.correct ? 'ok' : 'bad'}"><span class="rq-ic">${r.correct ? '✓' : '✗'}</span><div class="rq-main"><div class="rq-line"><span class="rq-en">${i + 1}. ${C.esc(entry.en)}</span> /${C.esc(sense.ipa || entry.ipa)}/ <span class="pill">${C.esc(typeL)}</span> ${C.esc(sense.zh)}</div><div class="rq-line">${line}</div>${r.rule ? `<div class="rq-rule">规则：${C.esc(r.rule)}</div>` : ''}${sense.ex ? `<div class="rq-ex">${C.esc(sense.ex)} — ${C.esc(sense.exZh)}</div>` : (entry.collocations && entry.collocations.length ? `<div class="rq-ex">常用搭配：${C.esc(entry.collocations.join(' / '))}</div>` : '')}</div></div>`;
    }).join('');
    const html = `<div class="modal">
      <div class="rp-head"><div class="grade-badge ${h.grade}">${h.grade}</div><div><div class="rp-title">${A.iconTag(h.grade === 'C' ? 'skull' : 'trophy')} ${h.grade === 'C' ? 'EXAM OVER' : 'EXAM REPORT'} <small>${C.esc(examModeName(h.mode))} · ${C.esc(h.bankName)} · ${C.esc(C.DIFFICULTY[h.difficulty].name)}难度</small></div>
        <div class="rp-meta"><span class="pill ${h.grade === 'C' ? 'red' : 'gold'}">评级 ${h.grade}</span>${h.accGoal ? `<span class="pill ${h.accGoalOk ? 'teal' : 'red'}">正确率目标 ${h.accGoal}% ${h.accGoalOk ? '✓ 达成' : '✗ 未达成'}</span>` : ''}<span class="pill">${extra.passed ? '达标通关' : (h.reason === 'quit' ? '提前交卷' : h.reason === 'time' ? '时间耗尽' : h.reason === 'hearts' ? '生命耗尽' : '未达标')}</span><span>${new Date(h.at).toLocaleString()}</span></div></div>
        <span class="flex-spacer"></span><button class="modal-close" type="button" data-act="pl-report-close">${A.iconTag('cross')}</button></div>
      <div class="rp-grid"><div class="rp-stats">
        <div class="rp-stat"><span>得分 SCORE</span><b class="gold">${h.score}</b></div>
        <div class="rp-stat"><span>答对 CORRECT</span><b>${h.correct} / ${h.total} 题</b></div>
        <div class="rp-stat"><span>正确率 ACCURACY</span><b>${Math.round(h.accuracy * 100)}%</b></div>
        <div class="rp-stat"><span>用时 TIME</span><b>${C.fmtTime(h.timeUsedMs)}</b></div>
        <div class="rp-stat"><span>最高连击 MAX COMBO</span><b>x${e.maxCombo}</b></div>
        <div class="rp-coins-box">金币结算：答对 ${h.correct}×2 + 评级 ${h.grade} +${extra.gradeBonus} + 连击 +${Math.min(e.maxCombo, 20)}${extra.doubled ? ' · <b>双倍金币卡 ×2</b>' : ''}<br>获得 <b>${A.iconTag('coin')} +${extra.coins}</b> 金币 · 当前余额 <b>${st.coins}</b>${extra.hatched.length ? '<br>孵化词灵伙伴：' + extra.hatched.map((c) => C.esc(c.name)).join('、') : ''}${extra.newly.length ? '<br>成就：' + extra.newly.map((a) => C.esc(a.name)).join('、') : ''}</div>
        <div class="ext-text" style="font-size:10px;color:#8f9bd0">错误词汇已加入错词本；薄弱词：${h.weak.length ? C.esc(h.weak.map((w) => w.en).join('、')) : '无，太强了！'}</div>
      </div>
      <div class="rp-list"><div class="rp-list-head">${A.iconTag('book')} 逐题解析（${e.records.length} 题）<span style="margin-left:auto;color:#8f9bd0;font-weight:600">错题 ${e.wrong} 道 · 点击词条可复习</span></div><div class="rp-list-scroll">${recRows || '<div class="empty">没有作答记录</div>'}</div></div></div>
      <div class="rp-foot"><span class="hint">成绩已保存到本地 · 错题自动进入错词本</span><button class="btn ghost" type="button" data-act="pl-report-hub">返回考试</button><button class="btn ghost" type="button" data-act="pl-report-wrong">查看错词本</button><button class="btn primary" type="button" data-act="pl-report-again" data-mode="${h.mode}">再来一次 ${A.iconTag('restart')}</button></div></div>`;
    A.openOverlay(html, { name: 'examReport', wide: true });
  }

  /* ============================================================
   *  Boss 连战 / 无尽生存（战斗引擎，带装备与必杀）
   * ============================================================ */
  async function startBattle(mode) {
    const st = S(), bank = st.settings.bank; await A.ensureBank(bank);
    clearTimers();
    const diff = st.settings.difficulty, d = C.DIFFICULTY[diff], lo = C.loadout(st), cfg = C.examConfig(mode, diff);
    if (st.items.shield > 0) { st.items.shield--; }
    const b = {
      mode, bank, diff, d, cfg, lo, rng: C.mulberry32((Date.now() ^ 0x1234abcd) >>> 0),
      bosses: mode === 'bossRush' ? [{ name: '词灵王 · 初试', hpMul: 0.8 }, { name: '暗影词灵', hpMul: 1.0 }, { name: '远古词灵主', hpMul: 1.25 }] : null,
      bossIdx: 0, wave: 0, enemy: null, playerHp: lo.maxHp, maxHp: lo.maxHp, shield: lo.startShield + (st.items.shield >= 0 ? 0 : 0), combo: 0, maxCombo: 0, charge: 0,
      coins: 0, kills: 0, correct: 0, wrong: 0, answered: 0, qElapsed: 0, approachMs: diff === 'easy' ? 13000 : diff === 'hard' ? 7500 : 10000,
      frozenUntil: 0, double: st.items.double > 0, reviveLeft: st.items.revive, reviveUsed: false, dragonWardUsed: false, thunderCount: 0,
      timeLeft: mode === 'endless' ? cfg.timeMs : 0, feedback: null, lastEntry: '', seed: (Date.now() & 0x7fffffff), startedAt: Date.now(), ended: false,
      potion: st.items.shield >= 0, wrongList: []
    };
    // 重新正确读取护盾药水（上面已消耗则补 25）
    if (b.lo && st.items.shield >= 0 && b.playerHp) { /* potion consumed flag */ }
    battle = b; cur = null;
    App.returnView = 'exam'; App.enterFocus('battle');
    spawnEnemy();
    nextBattleQ();
  }
  function spawnEnemy() {
    const b = battle, d = b.d, lo = b.lo;
    if (b.mode === 'bossRush') {
      const def = b.bosses[b.bossIdx];
      const hp = Math.round(80 * d.hpMul * def.hpMul);
      b.enemy = { name: def.name, kind: 'boss', hp, maxHp: hp, atk: Math.round(12 * d.atkMul), boss: true, phase: 1 };
      A.world.setEnemy('boss', 1, true);
    } else {
      const kinds = ['slime', 'ghost', 'mushroom', 'golem', 'slimeGold'];
      const hp = Math.round((22 + b.wave * 6) * d.hpMul);
      b.enemy = { name: `词灵 #${b.wave + 1}`, kind: kinds[b.wave % kinds.length], hp, maxHp: hp, atk: Math.round((5 + b.wave * 1.2) * d.atkMul), boss: false, phase: 1 };
      A.world.setEnemy(b.enemy.kind, 1, true);
    }
  }
  function nextBattleEntry() {
    const b = battle, st = S(), pool = W.pool(b.bank);
    let best = null, bestW = 0;
    for (let t = 0; t < 10; t++) {
      const e = pool[Math.floor(b.rng() * pool.length)];
      if (e.id === b.lastEntry) continue;
      const w = C.wordOf(st, e.id);
      let wt = w.wrong ? 2.2 : (w.stage >= 1 && w.stage <= 5 ? 1.6 : w.stage === 6 ? 1.0 : 0.7);
      if (b.rng() * 2.5 < wt) return e;
      if (!best) best = e;
    }
    return best || pool[Math.floor(b.rng() * pool.length)];
  }
  function nextBattleQ() {
    const b = battle, st = S(); if (!b || b.ended || !b.enemy || b.enemy.hp <= 0) return;
    const entry = nextBattleEntry(); b.lastEntry = entry.id;
    const w = C.wordOf(st, entry.id);
    const type = C.chooseType('battle', entry, w.stage, b.diff, b.rng, b.correct + b.wrong + 1);
    const q = C.buildQuestion(entry, type, b.rng, {});
    b.qElapsed = 0;
    cur = freshCur('battle', q, { feedback: null, hintAvailable: true, freezeAvailable: true, frozen: Date.now() < b.frozenUntil, tip: `战斗 · ${b.mode === 'bossRush' ? 'Boss ' + (b.bossIdx + 1) + '/3' : '第 ' + (b.wave + 1) + ' 波'}`, tip2: '答对攻击/蓄力，答错或倒计时归零会被敌人反击！' });
    renderBattle();
    A.autoSpeakQ(q); G.preloadVoice(entry.audio);
  }
  function renderBattle() {
    const b = battle, en = b.enemy, lo = b.lo, pct = Math.max(0, en.hp / en.maxHp * 100);
    const timerLeft = Math.max(0, b.approachMs - b.qElapsed);
    b.bossPhase = en.boss ? (en.hp <= en.maxHp * 0.25 ? 3 : en.hp <= en.maxHp * 0.5 ? 2 : 1) : 1;
    A.setScene(`<div class="plate ${en.boss ? 'boss' : ''} ${en.boss && b.bossPhase >= 2 ? 'enraged' : ''}"><div class="pl-top">${A.iconTag(en.boss ? 'crown' : 'skull')} ${C.esc(en.name)} ${en.boss && b.bossPhase >= 2 ? `<span class="pill red">狂暴 P${b.bossPhase}</span>` : ''}<small id="b-enemy-timer">${(timerLeft / 1000).toFixed(1)}s</small></div><div class="hpbar"><i style="width:${pct}%"></i></div><div class="pl-sub"><span>HP ${Math.max(0, en.hp)}/${en.maxHp}</span><span>攻击 ${en.atk}</span>${b.mode === 'endless' ? `<span class="pill ${b.timeLeft <= 15000 ? 'red' : 'gold'}" id="b-time">剩余 ${C.fmtTime(b.timeLeft)}</span>` : `<span>Boss ${b.bossIdx + 1}/${b.bosses.length}</span>`}<span class="flex-spacer"></span><span>击杀 ${b.kills}</span></div></div>`,
      `<div class="plate player"><div class="pl-top">${A.iconTag('hero')} ${C.esc(lo.char.name)} · ${C.esc(lo.weapon.name)} <small>HP ${b.playerHp}/${b.maxHp}</small></div><div class="hpbar"><i style="width:${Math.max(0, b.playerHp / b.maxHp * 100)}%"></i>${b.shield > 0 ? `<i class="shield" style="width:${Math.min(100, b.shield / b.maxHp * 100)}%"></i>` : ''}</div><div class="pl-sub">${b.shield > 0 ? `<span class="pill teal">护盾 ${b.shield}</span>` : ''}<span class="pill">连击 x${b.combo}（伤害 ×${(1 + Math.min(b.combo, 10) * 0.1).toFixed(1)}）</span><span class="pill ${b.charge >= 100 ? 'gold' : ''}">必杀 ${Math.min(100, Math.round(b.charge))}%</span>${b.double ? '<span class="pill gold">双倍金币卡</span>' : ''}${b.reviveLeft > 0 ? `<span class="pill teal">复活 ×${b.reviveLeft}</span>` : ''}<span class="flex-spacer"></span><button class="mini-btn" type="button" data-act="pl-battle-exit">撤退</button></div><div class="charge"><i style="width:${Math.min(100, b.charge)}%"></i></div></div>`);
    A.setPane(A.quizHTML(cur));
  }
  function battleChoice(i) {
    const q = cur.q; if (!q || !q.options || cur.answered || !battle || battle.ended) return; if (cur.elim.includes(i)) return;
    battleJudge(q.options[i].correct, q.options[i].text, i);
  }
  function battleSubmitSpell() {
    const q = cur.q; if (!q || cur.answered || !battle || battle.ended) return;
    const first = q.type === 'spell' ? q.first : ''; if (q.slots.length !== q.answer.length - first.length) return;
    battleJudge(spellWord(q) === q.answer, spellWord(q), -1);
  }
  function battleJudge(correct, chosenText, idx) {
    const b = battle, st = S(), q = cur.q, entry = entryOfQ(q), en = b.enemy, lo = b.lo;
    if (cur.answered || b.ended) return;
    b.answered++;
    if (correct) {
      b.correct++; b.combo++; b.maxCombo = Math.max(b.maxCombo, b.combo);
      C.recordBattleAnswer(entry, true); C.applyCorrect(entry, 'battle');
      const ch = lo.char, wep = lo.weapon, comp = lo.companion;
      const answerTime = b.qElapsed;
      let mult = 1 + Math.min(b.combo, 10) * 0.1;
      if (ch.comboDamage && b.combo >= ch.comboDamage.min) mult *= ch.comboDamage.mul;
      if (ch.fastDamage && answerTime <= ch.fastDamage.ms) mult *= ch.fastDamage.mul;
      if (ch.typeDamage && ch.typeDamage.types.includes(q.type)) mult *= ch.typeDamage.mul;
      if (wep.id === 'wep_mint' && b.combo >= 5) mult *= 1.1;
      let dmg = lo.atk * mult;
      const crit = b.rng() * 100 < lo.crit; if (crit) dmg *= (wep.critMult || 1.6);
      let ult = false, extra = 0, thunder = false;
      b.charge += 25 * lo.chargeRate;
      if (b.charge >= 100) { b.charge -= 100; ult = true; extra += lo.atk * 2.5 * lo.ultBoost * (1 + Math.min(b.combo, 10) * 0.05); if (lo.ultHeal) b.playerHp = Math.min(b.maxHp, b.playerHp + lo.ultHeal); }
      if (wep.thunder) { b.thunderCount++; if (b.thunderCount % 3 === 0) { extra += lo.atk * 0.6; thunder = true; } }
      const totalDmg = Math.max(1, Math.round(dmg + extra));
      const hitCoins = 2 + (ch.hitCoins || 0);
      b.coins += hitCoins;
      en.hp -= totalDmg;
      if (en.boss) { const np = en.hp <= en.maxHp * 0.25 ? 3 : en.hp <= en.maxHp * 0.5 ? 2 : 1; if (np > b.bossPhase) { b.bossPhase = np; window.App.toast('Boss 狂暴！进入阶段 ' + np, 'bad'); playSfx('combo', { streak: 10 }); } A.world.setEnemy('boss', b.bossPhase, true); }
      A.world.battleHit({ crit, ult, text: '-' + totalDmg + (thunder ? ' 雷!' : ''), color: themeColorOf(b.bank), enemyColor: monsterColor(en.kind) });
      if (ult) window.App.toast('必杀技发动！', 'good');
      playSfx('correct', { streak: b.combo }); if (b.combo >= 3) playSfx('combo', { streak: b.combo });
      const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: true, points: hitCoins, rule: q.rule, formLabel: q.form ? q.form.label : '' };
      b.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
      C.saveState(); A.updateTop();
      if (en.hp <= 0) {
        const killCoins = en.boss ? 25 : (b.mode === 'endless' ? 6 : 8);
        b.coins += killCoins; b.kills++;
        A.world.enemyDie({ text: '+' + killCoins, color: monsterColor(en.kind) }); playSfx('poof');
        renderBattle(); // hp 0
        later(() => battleEnemyDown(), 760);
      } else {
        renderBattle();
        later(() => { if (battle === b && !b.ended) nextBattleQ(); }, 520);
      }
    } else {
      battleHurt(entry, q, chosenText, idx, 'wrong');
    }
  }
  function battleHurt(entry, q, chosenText, idx, kind) {
    const b = battle, st = S(), lo = b.lo, en = b.enemy;
    b.wrong++; C.recordBattleAnswer(entry, false); C.applyWrong(entry, 'battle');
    if (entry && !b.wrongList.includes(entry.id)) b.wrongList.push(entry.id);
    const comp = lo.companion;
    const keep = st.permanents.comboCharm ? Math.floor(b.combo * 0.5) : (comp && comp.id === 'rocky' ? Math.floor(b.combo * 0.35) : 0);
    b.combo = keep;
    let dmg = en.atk;
    dmg *= (lo.battleDmgTaken || 1);
    if (lo.weapon.id === 'wep_dragon' && !b.dragonWardUsed) { dmg *= 0.4; b.dragonWardUsed = true; }
    dmg = Math.max(1, Math.round(dmg));
    let blocked = 0;
    if (b.shield > 0) { blocked = Math.min(b.shield, dmg); b.shield -= blocked; dmg -= blocked; }
    if (dmg > 0) b.playerHp = Math.max(0, b.playerHp - dmg);
    A.world.playerHit({ text: dmg > 0 ? '-' + dmg : '护盾格挡!', color: '#ff5c7a' });
    playSfx('wrong'); playSfx('hit');
    const fb = { entryId: entry.id, senseIndex: q.senseIndex, correct: false, kind, rule: q.rule, formLabel: q.form ? q.form.label : '' };
    b.feedback = fb; cur.feedback = fb; cur.answered = true; cur.selected = idx >= 0 ? idx : cur.selected; cur.revealCorrect = q.options ? [q.answerIndex] : null;
    C.saveState(); A.updateTop();
    if (b.playerHp <= 0 && b.reviveLeft > 0 && !b.reviveUsed) {
      b.reviveUsed = true; b.reviveLeft--; st.items.revive = Math.max(0, st.items.revive - 1); b.playerHp = Math.round(b.maxHp * 0.5); b.shield += 10;
      window.App.toast('复活羽毛发动！恢复 50% 生命', 'good'); C.saveState();
      renderBattle();
      later(() => { if (battle === b && !b.ended) nextBattleQ(); }, 750);
      return;
    }
    renderBattle();
    if (b.playerHp <= 0) later(() => finishBattle(false, 'hp'), 780);
    else if (b.mode === 'endless' && b.timeLeft <= 0) later(() => finishBattle(true, 'time'), 500);
    else later(() => { if (battle === b && !b.ended) nextBattleQ(); }, 750);
  }
  function battleTimeout() {
    const b = battle; if (!b || b.ended || !cur || cur.answered) return;
    const q = cur.q, entry = entryOfQ(q);
    window.App.toast('词灵攻击！超时了，看看正确释义', 'bad');
    battleHurt(entry, q, '超时', -1, 'timeout');
  }
  function battleEnemyDown() {
    const b = battle; if (!b || b.ended) return;
    if (b.mode === 'bossRush') {
      b.bossIdx++;
      if (b.bossIdx >= b.bosses.length) return finishBattle(true, 'boss');
      spawnEnemy(); window.App.toast('更强的 Boss 出现了：' + b.enemy.name, 'bad'); playSfx('select');
      renderBattle(); later(nextBattleQ, 600);
    } else {
      b.wave++; spawnEnemy(); renderBattle(); later(nextBattleQ, 420);
    }
  }
  function finishBattle(won, reason) {
    const b = battle; if (!b || b.ended) return;
    b.ended = true; clearTimers();
    const st = S(), total = b.correct + b.wrong, acc = total ? b.correct / total : 0;
    const grade = acc >= 0.92 ? 'S' : acc >= 0.82 ? 'A' : acc >= 0.70 ? 'B' : 'C';
    let baseCoins = b.coins + (b.mode === 'bossRush' && won ? 50 : 0);
    const doubled = b.double && st.items.double > 0;
    if (doubled) { st.items.double--; baseCoins *= 2; }
    const coins = C.earn(st, baseCoins);
    if (b.mode === 'bossRush' && won) { st.battle.bossRushClears++; C.addClear(); }
    if (b.mode === 'endless') { st.battle.bestEndless = Math.max(st.battle.bestEndless || 0, b.kills); C.addClear(); }
    const score = b.correct * 10 + b.maxCombo * 3 + b.kills * 5;
    const timeUsedMs = b.mode === 'endless' ? b.cfg.timeMs - Math.max(0, b.timeLeft) : Date.now() - b.startedAt;
    const weak = b.wrongList.map((id) => { const e = W.entryById(id); return e ? { en: e.en, zh: e.zh } : null; }).filter(Boolean);
    const accGoal = Math.max(0, Math.round(Number(st.settings.examAccuracyGoal) || 0));
    const accGoalOk = accGoal > 0 ? Math.round(acc * 100) >= accGoal : null;
    const hist = { mode: b.mode, bank: b.bank, bankName: bankName(b.bank), difficulty: b.diff, score, accuracy: acc, grade, correct: b.correct, total, timeUsedMs, at: Date.now(), coins, doubled, reason, kills: b.kills, weak, accGoal, accGoalOk };
    st.exam.history.unshift(hist); if (st.exam.history.length > 40) st.exam.history.length = 40;
    const hatched = C.syncCompanions(st); const newly = C.checkAchievements(st);
    C.saveState(); A.updateTop(); A.afterActivity();
    playSfx(won ? 'win' : 'lose');
    const title = b.mode === 'bossRush' ? (won ? 'BOSS RUSH CLEAR!' : 'RUSH FAILED') : (won ? 'SURVIVED!' : 'SURVIVAL OVER');
    const html = `<div class="modal">
      <div class="rp-head"><div class="grade-badge ${grade}">${grade}</div><div><div class="rp-title">${A.iconTag(won ? 'trophy' : 'skull')} ${title} <small>${C.esc(examModeName(b.mode))} · ${C.esc(bankName(b.bank))} · ${C.esc(b.d.desc)}</small></div>
        <div class="rp-meta"><span class="pill ${won ? 'gold' : 'red'}">${won ? (b.mode === 'bossRush' ? '连战通关' : '生存成功') : (reason === 'hp' ? '生命耗尽' : '挑战结束')}</span>${accGoal ? `<span class="pill ${accGoalOk ? 'teal' : 'red'}">正确率目标 ${accGoal}% ${accGoalOk ? '✓ 达成' : '✗ 未达成'}</span>` : ''}<span class="pill">击杀 ${b.kills}</span><span class="pill">最高连击 x${b.maxCombo}</span><span>${b.lo.char.name} · ${b.lo.weapon.name}</span></div></div><span class="flex-spacer"></span><button class="modal-close" type="button" data-act="pl-report-close">${A.iconTag('cross')}</button></div>
      <div class="rp-grid"><div class="rp-stats">
        <div class="rp-stat"><span>得分 SCORE</span><b class="gold">${score}</b></div>
        <div class="rp-stat"><span>答对 CORRECT</span><b>${b.correct} / ${total} 题</b></div>
        <div class="rp-stat"><span>正确率 ACCURACY</span><b>${Math.round(acc * 100)}%</b></div>
        <div class="rp-stat"><span>用时 TIME</span><b>${C.fmtTime(timeUsedMs)}</b></div>
        <div class="rp-stat"><span>击杀 KILLS</span><b>${b.kills} 只</b></div>
        <div class="rp-coins-box">金币结算：战斗掉落 ${b.coins}${b.mode === 'bossRush' && won ? ' + 通关奖励 50' : ''}${doubled ? ' · <b>双倍金币卡 ×2</b>' : ''}<br>获得 <b>${A.iconTag('coin')} +${coins}</b> 金币 · 当前余额 <b>${st.coins}</b>${hatched.length ? '<br>孵化词灵伙伴：' + hatched.map((c) => C.esc(c.name)).join('、') : ''}${newly.length ? '<br>成就：' + newly.map((a) => C.esc(a.name)).join('、') : ''}</div>
        <div class="ext-text" style="font-size:10px;color:#8f9bd0">答错的词已进入错词本：${weak.length ? C.esc(weak.map((w) => w.en).join('、')) : '无，发挥完美！'}</div></div>
      <div class="rp-list"><div class="rp-list-head">${A.iconTag('sword')} 战斗回放要点<span style="margin-left:auto;color:#8f9bd0;font-weight:600">错词 ${b.wrong} 道 · 必杀按武器攻速蓄力</span></div><div class="rp-list-scroll"><div class="ext-text"><b>本局玩法：</b>答对 → 角色攻击并累积连击（最高伤害 ×2）与必杀槽；按武器攻速蓄满 100% 自动释放必杀技；答错/超时 → 被敌人反击并清空连击（连击护符/词灵可保留部分）；Boss 在 50% / 25% 血量进入狂暴阶段。<br><br><b>装备生效：</b>${C.esc(b.lo.char.name)}（${C.esc(b.lo.char.battle)}）、${C.esc(b.lo.weapon.name)}（${C.esc(b.lo.weapon.desc)}）${b.lo.companion ? '、随行 ' + C.esc(b.lo.companion.name) + '（' + C.esc(b.lo.companion.passive) + '）' : ''}。<br><br><b>建议：</b>错词会在战斗中被优先抽到，答对可推进收服进度；去错词本重练可以稳定刷金币与掌握度。</div></div></div></div>
      <div class="rp-foot"><span class="hint">成绩已保存 · 继续背词可提升装备与词灵</span><button class="btn ghost" type="button" data-act="pl-report-hub">返回考试</button><button class="btn primary" type="button" data-act="pl-report-again" data-mode="${b.mode}">再来一次 ${A.iconTag('restart')}</button></div></div>`;
    A.openOverlay(html, { name: 'battleResult', wide: true });
  }

  /* ============================================================
   *  统一动作分发
   * ============================================================ */
  function currentQuizKind() { return cur ? cur.kind : null; }
  function answerByIndex(i) {
    if (!cur) return;
    if (cur.kind === 'story') storyAnswerChoice(i);
    else if (cur.kind === 'review' || cur.kind === 'wrongReview') reviewAnswer(i);
    else if (cur.kind === 'memory') memoryChoice(i);
    else if (cur.kind === 'exam') examChoice(i);
    else if (cur.kind === 'battle') battleChoice(i);
  }
  function submitSpell() {
    if (!cur) return;
    if (cur.kind === 'story') storySubmitSpell();
    else if (cur.kind === 'review' || cur.kind === 'wrongReview') reviewSubmitSpell();
    else if (cur.kind === 'memory') memorySubmitSpell();
    else if (cur.kind === 'exam') examSubmitSpell();
    else if (cur.kind === 'battle') battleSubmitSpell();
  }
  function tileClick(i) {
    if (!cur || cur.answered) return; const q = cur.q; if (!q || !q.tiles) return;
    const t = q.tiles[i]; if (!t || t.used) return;
    const first = q.type === 'spell' ? q.first : ''; if (q.slots.length >= q.answer.length - first.length) return;
    t.used = true; q.slots.push(i); playSfx('tick'); refreshQuizPane();
  }
  function slotClick(i) {
    if (!cur || cur.answered) return; const q = cur.q; if (!q || !q.tiles) return;
    if (i >= q.slots.length) return;
    while (q.slots.length > i) { const ti = q.slots.pop(); q.tiles[ti].used = false; }
    playSfx('back'); refreshQuizPane();
  }
  function refreshQuizPane() { if (cur) A.setPane(A.quizHTML(cur)); }
  function quizSpeak(slow) {
    if (!cur) return; const q = cur.q, e = entryOfQ(q);
    if (q.type === 'listen') A.speakAudio(q.audio || e.pronunciations[0].audio, slow, null);
    else { const s = e.senses[q.senseIndex] || e.senses[0]; const pr = e.pronunciations[s.pron] || e.pronunciations[0]; A.speakAudio(pr.audio, slow, null); }
  }
  function closeReport() { A.closeOverlay(); }
  function exitTo(view) { clearTimers(); if (cur) cur.answered = true; A.closeOverlay(); cur = null; if (view) App.returnView = view; A.exitFocus(); }
  function requestExitFocus() {
    if (exam && !exam.ended) { finishExam('quit'); return true; }
    if (battle && !battle.ended) { finishBattle(false, 'quit'); return true; }
    if (story) { clearTimers(); story = null; cur = null; exitTo('learn'); return true; }
    if (review) { clearTimers(); review = null; cur = null; exitTo('learn'); return true; }
    if (memory) { clearTimers(); memory = null; cur = null; exitTo('learn'); return true; }
    exitTo(); return true;
  }

  function playAction(act, el, ev) {
    switch (act) {
      // 对话 / 学习卡
      case 'start-memory': startMemory(); return true;
      case 'memory-help': if (memory && A.openMemoryIntro) A.openMemoryIntro(true); return true;
      case 'pl-mem-next': if (memory && memory.phase === 'study') { const nw = Date.now(); if (nw < memGuardUntil) return true; memGuardUntil = nw + 200; memory.idx++; renderMemoryStep(); } return true;
      case 'pl-story-next': storyNext(); return true;
      case 'pl-story-skip': if (story && story.dialogue) finishDialogue(true); return true;
      case 'pl-reveal': if (story && story.phase === 'learn' && !story.revealed) { story.revealed = true; story.tab = 'senses'; playSfx('select'); renderStoryLearn(); } return true;
      case 'pl-tab': if (story && story.phase === 'learn') { story.tab = el.dataset.t; playSfx('tick'); renderStoryLearn(); } return true;
      case 'pl-rate': playRate(el.dataset.r); return true;
      case 'pl-detail': if (story && story.phase === 'learn') { const e = story.batch[story.learnIdx]; if (e) A.openWordDetail(e.id); } else if (cur) { const e = entryOfQ(cur.q); if (e) A.openWordDetail(e.id); } return true;
      case 'pl-speak': if (story && story.phase === 'learn') { const e = story.batch[story.learnIdx]; if (e) A.speakEntry(e, Number(el.dataset.i || 0), el.dataset.slow === '1', el); } return true;
      case 'pl-qspeak': quizSpeak(el.dataset.slow === '1'); return true;
      case 'pl-lspeak': { const e = W.entryById(el.dataset.id); if (e) A.speakEntry(e, Number(el.dataset.sense || 0), el.dataset.slow === '1', el); return true; }
      case 'pl-ldetail': A.openWordDetail(el.dataset.id); return true;
      // 答题
      case 'pl-answer': answerByIndex(Number(el.dataset.i)); return true;
      case 'pl-tile': tileClick(Number(el.dataset.i)); return true;
      case 'pl-slot': slotClick(Number(el.dataset.i)); return true;
      case 'pl-s-back': if (cur && !cur.answered && cur.q.slots.length) { const ti = cur.q.slots.pop(); cur.q.tiles[ti].used = false; playSfx('back'); refreshQuizPane(); } return true;
      case 'pl-s-clear': if (cur && !cur.answered && cur.q.slots.length) { resetSpell(cur.q); playSfx('back'); refreshQuizPane(); } return true;
      case 'pl-s-submit': submitSpell(); return true;
      case 'pl-hint': if (cur && cur.kind === 'exam') examHint(); else if (cur && cur.kind === 'battle') battleHint(); return true;
      case 'pl-freeze': if (cur && cur.kind === 'exam') examFreeze(); else if (cur && cur.kind === 'battle') battleFreeze(); return true;
      case 'pl-exam-submit': if (exam && !exam.ended) { finishExam('quit'); } return true;
      case 'pl-battle-exit': if (battle && !battle.ended) { finishBattle(false, 'quit'); } return true;
      // 剧情结算
      case 'pl-story-home': exitTo(); return true;
      case 'pl-story-again': if (story) { const b = story.bank; clearTimers(); story = null; startStory(); } return true;
      case 'go-exam-from-story': clearTimers(); story = null; App.returnView = 'exam'; if (ui.focus) { App.ui.focus = null; A.exitFocus(); } else { A.$('focus').hidden = true; A.$('app').hidden = false; A.ui.focus = null; A.go('exam'); } return true;
      case 'pl-exit': exitTo('learn'); return true;
      case 'focus-exit': return requestExitFocus();
      // 报告
      case 'pl-report-again': { const mode = el.dataset.mode || (exam && exam.mode); A.closeOverlay(); if (mode === 'bossRush' || mode === 'endless') startBattle(mode); else startExam(mode); return true; }
      case 'pl-report-hub': exitTo('exam'); return true;
      case 'pl-report-wrong': A.closeOverlay(); A.ui.learnTab = 'wrong'; exitTo('learn'); return true;
      case 'pl-report-close': A.closeOverlay(); return true;
      default: return false;
    }
  }
  const App2 = A;
  function battleHint() {
    const b = battle, st = S(); if (!b || !cur || cur.answered || st.items.hint <= 0) return;
    const q = cur.q;
    if (q.options) { const wrongs = q.options.map((o, i) => i).filter((i) => !q.options[i].correct && !cur.elim.includes(i)); if (!wrongs.length) return; C.shuffle(wrongs, b.rng); cur.elim.push(...wrongs.slice(0, 2)); }
    else if (q.tiles) { const first = q.type === 'spell' ? q.first : ''; const needed = q.answer[first.length + q.slots.length]; const ti = q.tiles.findIndex((t) => !t.used && t.ch === needed); if (ti < 0) return; q.tiles[ti].used = true; q.slots.push(ti); }
    else return;
    st.items.hint--; C.saveState(); playSfx('tick'); window.App.toast('已使用排除器', ''); renderBattle();
  }
  function battleFreeze() {
    const b = battle, st = S(); if (!b || !cur || cur.answered || st.items.freeze <= 0 || cur.frozen) return;
    st.items.freeze--; b.frozenUntil = Date.now() + 8000; cur.frozen = true; C.saveState(); playSfx('select'); window.App.toast('时停沙漏：8 秒内敌人无法行动', 'good'); renderBattle();
  }

  /* ---------------- 键盘 ---------------- */
  function playKey(e) {
    const key = e.key;
    if (A.ui.overlay && ['examReport', 'battleResult'].includes(A.ui.overlay)) {
      if (key === 'Enter') { const b = A.$('overlay-inner').querySelector('[data-act="pl-report-again"]'); if (b) { b.click(); e.preventDefault(); } }
      if (key === 'Escape') { A.closeOverlay(); e.preventDefault(); }
      return true;
    }
    if (A.ui.overlay) return false;
    // 剧情对话
    if (story && story.phase === 'dialogue') {
      if (key === ' ' || key === 'Enter') { e.preventDefault(); storyNext(); return true; }
      return false;
    }
    // 学习卡片
    if (story && story.phase === 'learn') {
      if (key === ' ' || key === 'Enter') { e.preventDefault(); if (!story.revealed) playAction('pl-reveal'); else if (story.pendingRate) playRate(story.pendingRate); return true; }
      if (['1', '2', '3'].includes(key)) { e.preventDefault(); playRate(key === '1' ? 'know' : key === '2' ? 'fuzzy' : 'unknown'); return true; }
      return false;
    }
    // 题目
    if (cur && !cur.answered) {
      const q = cur.q;
      if (q.type === 'spell' || q.type === 'formWrite') {
        if (/^[a-zA-Z]$/.test(key)) {
          const ch = key.toLowerCase(); const first = q.type === 'spell' ? q.first : '';
          if (q.slots.length >= q.answer.length - first.length) return false;
          const need = q.answer[first.length + q.slots.length];
          let ti = q.tiles.findIndex((t) => !t.used && t.ch === ch);
          if (ti < 0 && ch === need) ti = q.tiles.findIndex((t) => !t.used && t.ch === ch);
          if (ti >= 0 && q.tiles[ti].ch === ch) { e.preventDefault(); tileClick(ti); }
          return true;
        }
        if (key === 'Backspace') { e.preventDefault(); playAction('pl-s-back'); return true; }
        if (key === 'Enter') { e.preventDefault(); submitSpell(); return true; }
        return false;
      }
      if (q.options) {
        let idx = '1234'.indexOf(key); if (idx < 0) idx = 'abcd'.indexOf(key.toLowerCase());
        if (idx >= 0 && idx < q.options.length) { e.preventDefault(); answerByIndex(idx); return true; }
      }
    }
    if (key === 'Enter' && cur && cur.answered && (cur.kind === 'story' || cur.kind === 'review' || cur.kind === 'wrongReview')) { e.preventDefault(); return true; }
    return false;
  }
  function handleEscape() {
    if (story || review || exam || battle || memory) return requestExitFocus();
    return false;
  }
  window.__handleBack = function () {
    if (A.ui.overlay) { A.closeOverlay(); return true; }
    if (A.ui.focus) return requestExitFocus();
    return false;
  };

  /* ---------------- 主循环钩子 ---------------- */
  function focusTick(dt) {
    if (exam && !exam.ended) {
      if (!exam.frozenUntil || Date.now() >= exam.frozenUntil) {
        if (cur && !cur.answered) exam.timeMs = (exam.timeMs || 0) + dt;
        if (exam.cfg.timeMs) {
          exam.timeLeft -= dt;
          const el = document.getElementById('exam-timer'); if (el) el.textContent = C.fmtTime(Math.max(0, exam.timeLeft));
          if (exam.timeLeft <= 0) { exam.timeLeft = 0; examTimeUp(); }
        }
        if (cur && !cur.answered && exam.timeMs && exam.timeMs > 60000) { /* safety */ }
      }
    }
    if (battle && !battle.ended && cur && !cur.answered) {
      if (!battle.frozenUntil || Date.now() >= battle.frozenUntil) {
        battle.qElapsed += dt;
        if (battle.mode === 'endless') {
          battle.timeLeft -= dt;
          const te = document.getElementById('b-time'); if (te) te.textContent = '剩余 ' + C.fmtTime(Math.max(0, battle.timeLeft));
          if (battle.timeLeft <= 0) { battle.timeLeft = 0; finishBattle(true, 'time'); return; }
        }
        const et = document.getElementById('b-enemy-timer'); if (et) et.textContent = Math.max(0, (battle.approachMs - battle.qElapsed) / 1000).toFixed(1) + 's';
        if (battle.qElapsed >= battle.approachMs) battleTimeout();
      }
    }
  }

  A.playAction = playAction; A.playKey = playKey; A.focusTick = focusTick; A.handleEscape = handleEscape;
  A.onLeaveFocus = function () { clearTimers(); cur = null; exam = null; battle = null; review = null; story = null; memory = null; };
  A.startStory = startStory; A.startReview = startReview; A.startExam = startExam; A.startMemory = startMemory;
  A.onSettingsChange = function () { if (A.world) { const b = W.bankMeta(S().settings.bank); A.world.setTheme(b.theme); } };
  window.__DEBUG__ = () => ({ focus: A.ui.focus, overlay: A.ui.overlay, view: A.ui.view, cur: cur ? { kind: cur.kind, q: cur.q, answered: cur.answered, elim: cur.elim, selected: cur.selected, retry: cur.retry } : null, story: story ? { phase: story.phase, bank: story.bank, learnIdx: story.learnIdx, batch: story.batch.map((e) => e.id), revealed: story.revealed, dlg: story.dialogue ? { idx: story.dialogue.idx, after: story.dialogue.after } : null, battle: story.battle ? { ei: story.battle.ei, enemies: story.battle.enemies.map((e) => ({ name: e.name, hp: e.hpLeft, boss: !!e.boss })), correct: story.battle.correct, coins: story.battle.coins } : null } : null, exam: exam ? { mode: exam.mode, idx: exam.idx, total: exam.questions.length, hearts: exam.hearts, score: exam.score, timeLeft: exam.timeLeft, ended: exam.ended, records: exam.records.length } : null, battle: battle ? { mode: battle.mode, enemy: battle.enemy, playerHp: battle.playerHp, maxHp: battle.maxHp, coins: battle.coins, kills: battle.kills, ended: battle.ended, bossIdx: battle.bossIdx } : null, review: review ? { idx: review.idx, total: review.entries.length, ended: review.ended } : null, memory: memory ? { idx: memory.idx, total: memory.steps.length, phase: memory.phase, step: memory.step && memory.step.kind, ended: memory.ended, correct: memory.correct, wrong: memory.wrong, coins: memory.coins, steps: memory.steps.map((x) => x.id + ':' + x.kind + (x.relearn ? ':r' : '')) } : null });
})();
