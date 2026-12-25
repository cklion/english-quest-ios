/* 单词像素岛 — 离线音频引擎
 *  · 8-bit 音效 / chiptune 循环 BGM：WebAudio 实时合成（无外部文件）
 *  · 单词/短语发音：本地预生成 WAV（audio/words/<id>.wav，Windows Zira 离线 TTS），
 *    通过 HTMLAudioElement 播放，支持慢速（playbackRate 0.72，保持音调）。
 */
(function () {
  'use strict';

  const DEFAULTS = { voiceOn: true, sfxOn: true, bgmOn: true, voiceVol: 0.95, sfxVol: 0.7, bgmVol: 0.4 };

  const S = Object.assign({}, DEFAULTS);
  let ctx = null, masterSfx = null, masterBgm = null, noiseBuf = null;
  let unlocked = false;
  let bgmTimer = null, bgmStep = 0, bgmNext = 0, bgmWanted = false;
  let voiceEl = null, voiceSrc = '', voicePlaying = false;
  const listeners = [];

  // 简易音符频率
  const NOTE = { C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5 };

  // 32 步（八分音符）活泼小调：C 大调五声音阶
  const BGM_MELODY = [
    659, 0, 784, 0, 880, 784, 659, 0, 587, 659, 0, 523, 0, 587, 0, 659,
    784, 0, 659, 587, 523, 0, 587, 659, 784, 0, 880, 784, 659, 0, 587, 523
  ];
  const BGM_BASS = [
    131, 0, 131, 0, 196, 0, 196, 0, 175, 0, 175, 0, 131, 0, 131, 0,
    131, 0, 131, 0, 196, 0, 196, 0, 175, 0, 165, 0, 131, 0, 196, 0
  ];
  const BGM_STEP = 0.24; // 秒

  function emit() { listeners.forEach((fn) => { try { fn(); } catch (_) {} }); }
  function onChange(fn) { listeners.push(fn); }

  function ensureCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (_) { return null; }
    masterSfx = ctx.createGain(); masterSfx.gain.value = S.sfxVol; masterSfx.connect(ctx.destination);
    masterBgm = ctx.createGain(); masterBgm.gain.value = S.bgmVol; masterBgm.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 0.4);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function unlock() {
    const c = ensureCtx();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
    unlocked = true;
    if (bgmWanted) startScheduler();
    return c;
  }

  function applyVolumes() {
    if (masterSfx) masterSfx.gain.value = S.sfxOn ? S.sfxVol : 0;
    if (masterBgm) masterBgm.gain.value = S.bgmOn ? S.bgmVol : 0;
    if (voiceEl) voiceEl.volume = S.voiceOn ? S.voiceVol : 0;
  }

  function setSettings(next) {
    Object.assign(S, next);
    applyVolumes();
    if (!S.bgmOn) stopScheduler(); else if (bgmWanted && unlocked) startScheduler();
    emit();
  }
  function getSettings() { return Object.assign({}, S); }

  /* ---------------- 合成音效 ---------------- */
  function tone(freq, dur, opts = {}) {
    if (!S.sfxOn) return;
    const c = ensureCtx();
    if (!c || c.state === 'suspended') return;
    const t0 = c.currentTime + (opts.delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = opts.type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.slideTo), t0 + dur);
    const vol = (opts.vol == null ? 0.25 : opts.vol);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(masterSfx);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, opts = {}) {
    if (!S.sfxOn) return;
    const c = ensureCtx();
    if (!c || c.state === 'suspended' || !noiseBuf) return;
    const t0 = c.currentTime + (opts.delay || 0);
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const filt = c.createBiquadFilter();
    filt.type = opts.filter || 'lowpass';
    filt.frequency.setValueAtTime(opts.freq || 900, t0);
    if (opts.freqTo) filt.frequency.exponentialRampToValueAtTime(opts.freqTo, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(opts.vol == null ? 0.25 : opts.vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt); filt.connect(g); g.connect(masterSfx);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }

  function sfx(name, opts = {}) {
    if (!S.sfxOn) return;
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') { c.resume().catch(() => {}); }
    switch (name) {
      case 'click': tone(660, 0.05, { type: 'square', vol: 0.16 }); break;
      case 'tick': tone(880, 0.035, { type: 'square', vol: 0.12 }); break;
      case 'select': tone(520, 0.05, { vol: 0.14 }); tone(780, 0.06, { vol: 0.14, delay: 0.045 }); break;
      case 'back': tone(420, 0.05, { vol: 0.12, slideTo: 300 }); break;
      case 'shoot': tone(920, 0.08, { type: 'square', vol: 0.14, slideTo: 480 }); break;
      case 'poof': noise(0.16, { vol: 0.22, freq: 1400, freqTo: 200 }); tone(140, 0.12, { type: 'triangle', vol: 0.22, slideTo: 60 }); break;
      case 'correct': {
        const n = Math.min(opts.streak || 1, 8);
        const base = 523.25 * Math.pow(1.06, n - 1);
        [1, 1.25, 1.5, 2].forEach((mul, i) => tone(base * mul, 0.1, { type: 'square', vol: 0.2, delay: i * 0.065 }));
        tone(base * 2, 0.18, { type: 'triangle', vol: 0.16, delay: 0.26 });
        break;
      }
      case 'combo': {
        const f = 700 + Math.min(opts.streak || 2, 10) * 70;
        tone(f, 0.06, { type: 'square', vol: 0.16 });
        tone(f * 1.5, 0.09, { type: 'square', vol: 0.16, delay: 0.07 });
        break;
      }
      case 'wrong': tone(240, 0.14, { type: 'sawtooth', vol: 0.22, slideTo: 150 }); tone(170, 0.22, { type: 'sawtooth', vol: 0.2, delay: 0.13, slideTo: 90 }); break;
      case 'hit': noise(0.2, { vol: 0.28, freq: 500, freqTo: 120 }); tone(90, 0.22, { type: 'triangle', vol: 0.3, slideTo: 45 }); break;
      case 'miss': noise(0.24, { vol: 0.28, freq: 600, freqTo: 100 }); tone(110, 0.26, { type: 'sawtooth', vol: 0.22, slideTo: 55 }); break;
      case 'warn': tone(988, 0.07, { type: 'square', vol: 0.16 }); tone(988, 0.07, { type: 'square', vol: 0.16, delay: 0.12 }); break;
      case 'start': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.1, { type: 'square', vol: 0.2, delay: i * 0.07 })); break;
      case 'pause': tone(440, 0.07, { type: 'triangle', vol: 0.2 }); tone(330, 0.1, { type: 'triangle', vol: 0.2, delay: 0.07 }); break;
      case 'resume': tone(330, 0.06, { type: 'triangle', vol: 0.2 }); tone(440, 0.09, { type: 'triangle', vol: 0.2, delay: 0.06 }); break;
      case 'win': {
        const seq = [523, 659, 784, 1047, 988, 1047, 1319, 1568];
        seq.forEach((f, i) => tone(f, i === seq.length - 1 ? 0.5 : 0.14, { type: 'square', vol: 0.22, delay: i * 0.12 }));
        [523, 659, 784, 1047].forEach((f) => tone(f, 0.7, { type: 'triangle', vol: 0.12, delay: 1.0 }));
        break;
      }
      case 'lose': [392, 349, 294, 220].forEach((f, i) => tone(f, i === 3 ? 0.45 : 0.2, { type: 'triangle', vol: 0.24, delay: i * 0.18 })); break;
      default: break;
    }
  }

  /* ---------------- chiptune BGM ---------------- */
  function scheduleStep(step, when) {
    const c = ctx;
    if (!c) return;
    const mel = BGM_MELODY[step % BGM_MELODY.length];
    const bass = BGM_BASS[step % BGM_BASS.length];
    if (mel) {
      const osc = c.createOscillator(); const g = c.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(mel, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.075, when + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, when + BGM_STEP * 0.92);
      osc.connect(g); g.connect(masterBgm);
      osc.start(when); osc.stop(when + BGM_STEP);
    }
    if (bass) {
      const osc = c.createOscillator(); const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bass, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.16, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + BGM_STEP * 1.6);
      osc.connect(g); g.connect(masterBgm);
      osc.start(when); osc.stop(when + BGM_STEP * 1.7);
    }
    // 轻量打击：每 4 步一个沙锤 noise
    if (step % 4 === 2) {
      const src = c.createBufferSource(); src.buffer = noiseBuf;
      const filt = c.createBiquadFilter(); filt.type = 'highpass'; filt.frequency.value = 3500;
      const g = c.createGain();
      g.gain.setValueAtTime(0.03, when); g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
      src.connect(filt); filt.connect(g); g.connect(masterBgm);
      src.start(when); src.stop(when + 0.08);
    }
  }
  function startScheduler() {
    const c = ensureCtx();
    if (!c || bgmTimer || !S.bgmOn || !unlocked) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    bgmNext = Math.max(bgmNext, c.currentTime + 0.08);
    bgmTimer = setInterval(() => {
      if (!ctx || ctx.state !== 'running') return;
      while (bgmNext < ctx.currentTime + 0.18) {
        const step = bgmStep % BGM_MELODY.length;
        scheduleStep(step, bgmNext);
        bgmNext += BGM_STEP;
        bgmStep = (bgmStep + 1) % BGM_MELODY.length;
      }
    }, 40);
  }
  function stopScheduler() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }
  function bgmStart() {
    bgmWanted = true;
    if (unlocked) { bgmStep = 0; bgmNext = 0; startScheduler(); }
  }
  function bgmPause() { bgmWanted = false; stopScheduler(); }
  function bgmResume() { bgmWanted = true; if (unlocked) startScheduler(); }
  function bgmStop() { bgmWanted = false; stopScheduler(); bgmStep = 0; bgmNext = 0; }

  /* ---------------- 单词发音（本地 WAV） ---------------- */
  function ensureVoice() {
    if (voiceEl) return voiceEl;
    voiceEl = new Audio();
    voiceEl.preload = 'auto';
    voiceEl.setAttribute('playsinline', '');
    // 以元素真实状态为准同步（避免切换音源时旧的 ended/pause 事件覆盖新一次播放）
    const sync = () => {
      const playing = !voiceEl.paused && !voiceEl.ended && !voiceEl.error;
      if (playing !== voicePlaying) { voicePlaying = playing; emit(); }
    };
    ['playing', 'ended', 'pause', 'error', 'loadstart', 'emptied'].forEach((ev) => voiceEl.addEventListener(ev, sync));
    return voiceEl;
  }

  // 预载当前词条的发音，使点击喇叭时无延迟
  function preloadVoice(path) {
    const el = ensureVoice();
    if (!path) return;
    if (voiceSrc !== path) {
      voiceSrc = path;
      el.src = path;
      try { el.load(); } catch (_) {}
    }
    el.volume = S.voiceOn ? S.voiceVol : 0;
  }

  function speak(path, opts = {}) {
    const el = ensureVoice();
    if (!S.voiceOn && !opts.force) return false;
    if (voiceSrc !== path) { voiceSrc = path; el.src = path; }
    el.volume = S.voiceOn ? S.voiceVol : 0.0001;
    el.preservesPitch = true;
    el.webkitPreservesPitch = true;
    try { el.pause(); } catch (_) {}
    try { el.currentTime = 0; } catch (_) {}
    el.defaultPlaybackRate = 1;
    el.playbackRate = opts.slow ? 0.72 : 1;
    const p = el.play();
    if (p && p.catch) p.catch(() => { voicePlaying = false; emit(); });
    voicePlaying = true;
    emit();
    return true;
  }

  function stopVoice() {
    if (!voiceEl) return;
    try { voiceEl.pause(); voiceEl.currentTime = 0; } catch (_) {}
    voicePlaying = false;
    emit();
  }

  function voiceState() {
    if (!voiceEl) return { src: null, paused: true, readyState: 0, error: null };
    return { src: voiceEl.src, paused: voiceEl.paused, readyState: voiceEl.readyState, error: voiceEl.error ? voiceEl.error.code : null, playbackRate: voiceEl.playbackRate };
  }

  window.GameAudio = {
    DEFAULTS, unlock, setSettings, getSettings, onChange, applyVolumes,
    sfx, bgmStart, bgmPause, bgmResume, bgmStop,
    preloadVoice, speak, stopVoice, voiceState,
    get voiceEl() { return voiceEl; },
    get voicePlaying() { return voicePlaying; },
    get unlocked() { return unlocked; },
    debug() {
      return {
        unlocked, ctxState: ctx ? ctx.state : null,
        sfxOn: S.sfxOn, bgmOn: S.bgmOn, voiceOn: S.voiceOn,
        bgmScheduler: !!bgmTimer, bgmWanted, bgmStep, voicePlaying,
        voice: voiceState()
      };
    }
  };
  window.GameAudio.NOTE = NOTE;
})();
