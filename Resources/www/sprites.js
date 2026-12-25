/* 单词像素岛 — 像素图标 + 像素场景渲染器（全部代码生成，无外部图片/字体） */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  1. 像素 UI 图标（矩阵 → 内联 SVG data URI，离线可用）
   * ------------------------------------------------------------------ */
  const ICONS = {
    heart: {
      colors: { R: '#ff5c7a', r: '#c93458', W: '#ffd0da' },
      rows: [
        '.RR...RR.',
        'RWRR.RRRR',
        'RWRRRRRRR',
        'RRRRRRRRR',
        '.RRRRRRr.',
        '..RRRRr..',
        '...RRr...',
        '....r....'
      ]
    },
    heartEmpty: {
      colors: { R: '#3a4268', r: '#2a3152', W: '#4c5684' },
      rows: [
        '.RR...RR.',
        'RWRR.RRRR',
        'RWRRRRRRR',
        'RRRRRRRRR',
        '.RRRRRRr.',
        '..RRRRr..',
        '...RRr...',
        '....r....'
      ]
    },
    clock: {
      colors: { T: '#5ee6c8', t: '#2bb59c', F: '#0e1330', H: '#ffd166' },
      rows: [
        '..TTTTT..',
        '.TtttttT.',
        'TttFttttT',
        'TttFttttT',
        'TttFHHttT',
        'TtttttttT',
        '.TtttttT.',
        '..TTTTT..',
        '.........'
      ]
    },
    fire: {
      colors: { O: '#ff7a45', Y: '#ffd166', W: '#fff3c4' },
      rows: [
        '....O....',
        '...OO....',
        '..OYYO...',
        '.OYYYYO..',
        '.OYWWYO..',
        '.OYWYYO.O',
        '..OYYYOO.',
        '..OYYYO..',
        '...OOO...'
      ]
    },
    star: {
      colors: { Y: '#ffd166', y: '#f0a93b', W: '#fff6d0' },
      rows: [
        '....Y....',
        '...YYY...',
        '...YyY...',
        'YYYYYYYYY',
        '.YYWYYYY.',
        '..YYyYY..',
        '.YYYYYYY.',
        '.YY...YY.',
        '.Y.....Y.'
      ]
    },
    house: {
      colors: { R: '#ff6b6b', r: '#c93458', W: '#ffe9c9', B: '#5ec8e8', K: '#7a4a2b', h: '#8a93b8' },
      rows: [
        '..hRRRR..',
        '.RRRRRRR.',
        'RRRRRRRRR',
        'rrrrrrrrr',
        'WWWWWWWWW',
        'WBBWWWKKW',
        'WBBWWWKKW',
        'WWWWWWKKW',
        'WWWWWWKKW'
      ]
    },
    book: {
      colors: { B: '#4a7bff', b: '#2d50b8', W: '#fff6e8', R: '#ff5c7a', G: '#5ee6c8' },
      rows: [
        '.BBBBBBBB',
        'BWWWWWWWB',
        'BWRWWWWWB',
        'BWRWWGWWB',
        'BWRWWWWWB',
        'BWWWWWWWB',
        'BWWWWGWWB',
        'BWWWWWWWB',
        '.bbbbbbbb'
      ]
    },
    plane: {
      colors: { W: '#fff6e8', B: '#5ec8e8', R: '#ff6b6b' },
      rows: [
        '....W....',
        '...WW....',
        '...WWW...',
        'WWWWWWWWW',
        '.WWWWWWW.',
        '...WWW...',
        '..WWBWW..',
        '..W...W..',
        '.R.....R.'
      ]
    },
    briefcase: {
      colors: { K: '#4a2f1f', B: '#b9793f', b: '#8a5628', Y: '#ffd166' },
      rows: [
        '..KKKKK..',
        '..K...K..',
        'KKKKKKKKK',
        'KBBBBBBBK',
        'KBBYYBBBK',
        'KBBYYBBBK',
        'KbBBBBBBK',
        'KbBBBBBBK',
        'KKKKKKKKK'
      ]
    },
    target: {
      colors: { R: '#ff5c7a', W: '#fff6e8', Y: '#ffd166' },
      rows: [
        '..RRRRR..',
        '.RRRRRRR.',
        'RRWWWWWRR',
        'RWWRRRWWR',
        'RWWRYRWWR',
        'RWWRRRWWR',
        'RRWWWWWRR',
        '.RRRRRRR.',
        '..RRRRR..'
      ]
    },
    trophy: {
      colors: { Y: '#ffd166', y: '#f0a93b', W: '#fff6d0' },
      rows: [
        'YYYYYYYYY',
        'YWWYYYYYY',
        'YYYYYYYYY',
        '.YYYYYYY.',
        '..YYYYY..',
        '...YYY...',
        '....Y....',
        '...YYY...',
        '..yYYYy..'
      ]
    },
    skull: {
      colors: { W: '#e6dcff', w: '#a694e8', K: '#1a1f3d' },
      rows: [
        '..WWWWW..',
        '.WWWWWWW.',
        'WWKWWWKWW',
        'WWKWWWKWW',
        'WWWWKWWWW',
        '.WWWWWWW.',
        '..WwWwW..',
        '..W.W.W..'
      ]
    },
    speaker: {
      colors: { W: '#fff6e8', Y: '#ffd166' },
      rows: [
        '....WW...',
        '...WWW...',
        '..WWWW.Y.',
        'WWWWWW..Y',
        'WWWWWW..Y',
        'WWWWWW..Y',
        '..WWWW.Y.',
        '...WWW...',
        '....WW...'
      ]
    },
    soundOn: {
      colors: { W: '#fff6e8', Y: '#ffd166' },
      rows: [
        '....WW...',
        '...WWW...',
        '..WWWW.Y.',
        'WWWWWW..Y',
        'WWWWWW..Y',
        'WWWWWW..Y',
        '..WWWW.Y.',
        '...WWW...',
        '....WW...'
      ]
    },
    soundOff: {
      colors: { W: '#8a93b8', R: '#ff5c7a' },
      rows: [
        '....WW...',
        '...WWW...',
        '..WWWW...',
        'WWWWWW.R.',
        'WWWWWW..R',
        'WWWWWW.R.',
        '..WWWW...',
        '...WWW...',
        '....WW...'
      ]
    },
    pause: {
      colors: { W: '#fff6e8' },
      rows: [
        'WW...WW',
        'WW...WW',
        'WW...WW',
        'WW...WW',
        'WW...WW',
        'WW...WW',
        'WW...WW',
        'WW...WW'
      ]
    },
    play: {
      colors: { W: '#fff6e8' },
      rows: [
        'WW.......',
        'WWWW.....',
        'WWWWWW...',
        'WWWWWWWW.',
        'WWWWWWWWW',
        'WWWWWWWW.',
        'WWWWWW...',
        'WWWW.....',
        'WW.......'
      ]
    },
    restart: {
      colors: { W: '#fff6e8' },
      rows: [
        '..WWWWW..',
        '.WW...WWW',
        'WW.....WW',
        'WW.......',
        'WW.......',
        'WW.....WW',
        '.WW...WW.',
        '..WWWWW..'
      ]
    },
    check: {
      colors: { G: '#7bd88f' },
      rows: [
        '.......GG',
        '......GGG',
        '.....GGG.',
        'G...GGG..',
        'GG.GGG...',
        'GGGGG....',
        '.GGG.....',
        '..G......'
      ]
    },
    cross: {
      colors: { R: '#ff5c7a' },
      rows: [
        'RR.....RR',
        'RRR...RRR',
        '.RRR.RRR.',
        '..RRRRR..',
        '...RRR...',
        '..RRRRR..',
        '.RRR.RRR.',
        'RRR...RRR',
        'RR.....RR'
      ]
    },
    arrow: {
      colors: { W: '#1a1f3d' },
      rows: [
        '....W....',
        '....WW...',
        '....WWW..',
        'WWWWWWWWW',
        'WWWWWWWWW',
        '....WWW..',
        '....WW...',
        '....W....'
      ]
    },
    bolt: {
      colors: { Y: '#ffd166' },
      rows: [
        '....YYYY.',
        '...YYYY..',
        '..YYYY...',
        '.YYYYYYY.',
        '...YYYY..',
        '..YYYY...',
        '.YYY.....',
        '.YY......'
      ]
    },
    gear: {
      colors: { W: '#fff6e8', w: '#3a4268' },
      rows: [
        '..W.W.W..',
        '.WWWWWWW.',
        'WWWWWWWWW',
        '.WWwwwWW.',
        'WWWwWwWWW',
        '.WWwwwWW.',
        'WWWWWWWWW',
        '.WWWWWWW.',
        '..W.W.W..'
      ]
    }
  };


  Object.assign(ICONS, {
    coin: { colors: { Y: '#ffd166', y: '#e0a32b', W: '#fff3c4' }, rows: ['..YYYYY..', '.YYYYYYY.', 'YYWYYYYyY', 'YYWYYYYyY', 'YYWYYYYyY', 'YYWYYYYyY', 'YYWYYYYyY', '.YYYYYYY.', '..yyyyy..'] },
    sword: { colors: { W: '#e6ecff', w: '#aab6e0', Y: '#ffd166', K: '#7a4a2b' }, rows: ['.......WW', '......WWW', '.....WWW.', '....WWW..', '.Y.WWW...', '..YWW....', '.KYWW....', 'K..Y.....', '.........'] },
    shield: { colors: { B: '#5ec8e8', b: '#2a7fb8', Y: '#ffd166', W: '#fff6e8' }, rows: ['BBBBBBBBB', 'BYBBBBBYB', 'BBWWWWWBB', 'BBWYYYWBB', 'BBWYYYWBB', 'BBWWWWWBB', '.BBBBBBB.', '..BBBBB..', '...BBB...'] },
    bag: { colors: { B: '#b9793f', b: '#8a5628', Y: '#ffd166', K: '#4a2f1f' }, rows: ['..KK.KK..', '..KKKKK..', '.BBBBBBB.', 'BBBBBBBBB', 'BBYYBBBbB', 'BBYYBBBbB', 'BBBBBBBbB', 'BBBBBBBbB', 'BBBBBBBBB'] },
    chart: { colors: { B: '#5ee6c8', Y: '#ffd166', R: '#ff8fab', W: '#fff6e8' }, rows: ['W.......W', 'W...Y...W', 'W...Y...W', 'W.B.Y.R.W', 'W.B.Y.R.W', 'W.B.Y.R.W', 'WWWWWWWWW'] },
    lock: { colors: { Y: '#ffd166', K: '#1a1f3d' }, rows: ['..YYYYY..', '.YY...YY.', '.YY...YY.', 'YYYYYYYYY', 'YYYYYYYYY', 'YYYYKYYYY', 'YYYKKKYYY', 'YYYYKYYYY', 'YYYYYYYYY'] },
    egg: { colors: { W: '#fff6e8', w: '#e6dcff', P: '#ff8fab' }, rows: ['...WWW...', '..WWWWW..', '.WWPWWWW.', '.WWWWwWW.', 'WWWWWWWWW', 'WWPWWWWwW', 'WWWWWwWWW', '.WWwWWWW.', '..WWWWW..'] },
    note: { colors: { B: '#5ec8e8', W: '#fff6e8' }, rows: ['.BBBBBBB.', '.BWWWWWB.', '.BWWWWWB.', '.BWWWWWB.', '.BWWWWWB.', '.BWWWWWB.', '.BWWWWWB.', '.BBBBBBB.'] },
    pencil: { colors: { Y: '#ffd166', P: '#ff8fab', K: '#1a1f3d', W: '#fff6e8' }, rows: ['......YY.', '.....YYY.', '....YYY..', '...YYY...', '..YYY....', '.YYY.....', 'KYY......', 'KK.......', 'K........'] },
    crown: { colors: { Y: '#ffd166', R: '#ff5c7a', B: '#5ec8e8' }, rows: ['Y...Y...Y', 'YY.YYY.YY', 'YYYYYYYYY', 'YRYYBYYRY', 'YYYYYYYYY'] }
  });

  const iconCache = new Map();
  function iconURL(name) {
    if (iconCache.has(name)) return iconCache.get(name);
    const def = ICONS[name];
    if (!def) return '';
    const h = def.rows.length, w = Math.max(...def.rows.map((r) => r.length));
    let rects = '';
    for (let y = 0; y < h; y++) {
      const row = def.rows[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        if (ch === '.' || !def.colors[ch]) { x++; continue; }
        let n = 1;
        while (x + n < row.length && row[x + n] === ch) n++;
        rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${def.colors[ch]}"/>`;
        x += n;
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${rects}</svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    iconCache.set(name, url);
    return url;
  }
  function applyIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      const url = iconURL(name);
      if (url && el.dataset.iconApplied !== name) {
        el.style.backgroundImage = url;
        el.dataset.iconApplied = name;
      }
    });
  }
  window.PixelIcons = { has: (n) => !!ICONS[n], url: iconURL, apply: applyIcons };

  /* ------------------------------------------------------------------ *
   *  2. 像素角色矩阵
   * ------------------------------------------------------------------ */
  const HERO = {
    colors: { W: '#fff6e8', P: '#ff8fab', H: '#6c5ce7', h: '#a29bfe', Y: '#ffd166', K: '#1a1f3d', B: '#2bb59c', b: '#1f8f7e' },
    rows: [
      '.......HH.......',
      '......HHHH......',
      '.....HHhhHH.....',
      '....HHhYhhHH....',
      '...HHhYYYhhHH...',
      '..HHHHHHHHHHHH..',
      '.PW..WWWWWW..WP.',
      '.WWPWWWWWWWWPWW.',
      '.WWWWWWWWWWWWWW.',
      '.WWKKWWWWWWKKWW.',
      '.WWWWWWPWWPWWWW.',
      '..WWWWWKKWWWWW..',
      '...BBWWWWWWBB...',
      '..BBBWWWWWWBBB..',
      '..BBbWWWWWWbBB..',
      '..BBbWWWWWWbBB..',
      '..YBbWWWWWWbBY..',
      '..BBBBBBBBBBBB..',
      '...BB......BB...',
      '...KK......KK...'
    ]
  };

  const CRYSTAL = {
    colors: { W: '#ffffff', L: '#d6fff7', C: '#5ee6c8', D: '#2bb59c', S: '#8a93b8', s: '#5c668c', G: '#2a9a6e', T: '#ffd166' },
    rows: [
      '........LL........',
      '.......LCCL.......',
      '......LCWCCD......',
      '......LCWCCD......',
      '.....LCWWCCDD.....',
      '.....LCWWCCDD.....',
      '....LCWWCCCCDD....',
      '....LCWWCCCCDD....',
      '...LCWWCCCCCCDD...',
      '...LCWWCCCCCCDD...',
      '..LCWWCCCCCCCCDD..',
      '..LCWWCCCCCCCCDD..',
      '..LCWCCCCCCCCCDD..',
      '..LCWCCCCCCCCCDD..',
      '...LCCCCCCCCCDD...',
      '...LCCCCCCCCCDD...',
      '....LCCCCCCDDD....',
      '....LCCCCCCDDD....',
      '.....LCCCCDDD.....',
      '.....LCCCCDDD.....',
      '......LCCDDD......',
      '.......LDDD.......',
      '......SSSSSS......',
      '.....SSSSSSSS.....',
      '....STSSSSSSTS....',
      '....SssSSSSssS....',
      '...ssSSSSSSSSss...',
      '..GGGGGGGGGGGGGG..'
    ]
  };

  const MONSTERS = {
    slime: {
      colors: { G: '#6bcf63', g: '#3fa85a', L: '#d6ffd0', K: '#1a1f3d', P: '#ff8fab' },
      rows: [
        '.....GGGG.....',
        '...GGGGGGGG...',
        '..GLLGGGGGGG..',
        '.GLGGGGGGGGGG.',
        '.GLGGGGGGGGGG.',
        'GGGGGGGGGGGGGG',
        'GGKKGGGGGGKKGG',
        'GGKKGGGGGGKKGG',
        'GGGGPPGGPPGGGG',
        'GGGGGGKKGGGGGG',
        'gGGGGGGGGGGGGg'
      ]
    },
    slimeGold: {
      colors: { G: '#ffd166', g: '#e09a2b', L: '#fff6d0', K: '#1a1f3d', P: '#ff8fab' },
      rows: [
        '.....GGGG.....',
        '...GGGGGGGG...',
        '..GLLGGGGGGG..',
        '.GLGGGGGGGGGG.',
        '.GLGGGGGGGGGG.',
        'GGGGGGGGGGGGGG',
        'GGKKGGGGGGKKGG',
        'GGKKGGGGGGKKGG',
        'GGGGPPGGPPGGGG',
        'GGGGGGKKGGGGGG',
        'gGGGGGGGGGGGGg'
      ]
    },
    ghost: {
      colors: { V: '#b39dff', v: '#7c66d9', L: '#e6dcff', K: '#1a1f3d', P: '#ff8fab', W: '#fff6e8' },
      rows: [
        '....VVVVV....',
        '..VVVVVVVVV..',
        '.VVLLVVVVVVVV',
        '.VVLLVVVVVVVV',
        'VVVVVVVVVVVVV',
        'VVKKVVVVVVKKV',
        'VVKKVVVVVVKKV',
        'VVPPVVVVVPPVV',
        'VVVVVVKKVVVVV',
        'VVVVVVVVVVVVV',
        'VVvVVvVVvVVvV',
        '.v.V.v.V.v.V.'
      ]
    },
    mushroom: {
      colors: { R: '#ff6b6b', r: '#c93458', W: '#fff6e8', C: '#ffe9c9', K: '#1a1f3d', P: '#ff8fab' },
      rows: [
        '....RRRRRR....',
        '..RRRWWRRRRR..',
        '.RRRWWWWRWWRR.',
        'RRRRWWWWRWWWRR',
        'RRRRRWWRRWWWRR',
        'rRRRRRRRRRRRRr',
        '.rrRRRRRRRRrr.',
        '..CCCCCCCCCC..',
        '..CCKKCCKKCC..',
        '..CCKKCCKKCC..',
        '..CCPCCCCPCC..',
        '..CCCCKKCCCC..',
        '...CCCCCCCC...'
      ]
    },
    golem: {
      colors: { S: '#8a93b8', s: '#5c668c', L: '#b8c0e0', T: '#5ee6c8', K: '#1a1f3d', G: '#6bcf63', g: '#3fa85a' },
      rows: [
        '.....GG.G......',
        '...SSSSSSSSS...',
        '..SSLLLLLSSSS..',
        '.SSSSSSSSSSSSS.',
        '.SSTTSSSSSTTSS.',
        '.SSSSSSSSSSSSS.',
        '.SSSSSSKKKSSSS.',
        '.sSSSSSSSSSSSs.',
        '..sSSSSSSSSSs..',
        '..SSSsssssSSS..',
        '..SSSSSSSSSSS..',
        '.SSSS...SSSSS..',
        '.ssss...sssss..'
      ]
    }
  };


  MONSTERS.boss = {
    colors: { P: '#7c4dd6', p: '#532f9e', R: '#ff4d6d', W: '#fff6e8', K: '#1a1f3d', Y: '#ffd166' },
    rows: [
      '...W...YY...W...',
      '...WW..YY..WW...',
      '..PPWWYYYYWWPP..',
      '.PPPPWWWWWWPPPP.',
      'PPPPPPPPPPPPPPPP',
      'PPppPPPPPPPPppPP',
      'PPPRRPPPPPPRRPPP',
      'PPPRRPPPPPPRRPPP',
      'PPPPPPPPPPPPPPPP',
      'PPPPWWKKKKWWPPPP',
      'PPPPWKKWWKKWPPPP',
      '.PPPPPPPPPPPPPP.',
      '.pPPPPPPPPPPPPp.',
      '..ppPPPPPPPPpp..',
      '...pppppppppp...'
    ]
  };
  const EXTRA_SPRITES = {"char_warrior":{"colors":{"W":"#fff6e8","K":"#1a1f3d","R":"#d64545","r":"#9e2b2b","M":"#c3ccdd","m":"#7d8aa3","Y":"#ffd166","S":"#3b8fd4","s":"#2367a3","P":"#ff8fab"},"rows":[".......RR.......","......RRRR......",".....MMMMMM.....","....MMMMMMMM....","...MMmMMMMmMM...","...MMMMMMMMMM...","...MMWWWWWWMM...","...WWKWWWWKWW...","....WWWWWWWW....","..RRRMMMMMMRRR..",".SSSSSMMMMRRRR..","SSYYSSMMMMRRRR..","SSSSSSMYYMMRRRR.","SSYYSSMMMMMMRRR.",".SSSSSMMMMMRRR..","..SSS.MMMMMRR...",".....MMM.MMM....",".....MMM.MMM....",".....mmm.mmm....",".....KKK.KKK...."]},"char_ranger":{"colors":{"W":"#fff6e8","K":"#1a1f3d","P":"#ff8fab","H":"#1f8f5f","h":"#8ef0c0","B":"#2bb59c","b":"#177a68","Y":"#ffd166","T":"#c98a4a"},"rows":[".........hh.....","........hh......",".......hh.......",".....HHHHHH.....","....HHHHHHHH....","...HHHHHHHHHH...","..HHHHHHHHHHHH..","....WWWWWWWW....","....WWKWWKWW..TT",".....WWPPWW...T.","....BBWWWWBB..T.","...BBBBBBBBBB.T.","..BBbBBYYBBbBBT.","..BBbBBBBBBbBBT.","...BBBBBBBBBB.T.","...BBbBBBBbBB.T.","....BB....BB..T.","....BB....BB.T..","....bb....bb....","....KK....KK...."]},"char_scholar":{"colors":{"W":"#fff6e8","K":"#1a1f3d","H":"#3a2f7a","h":"#5b4bc4","Y":"#ffd166","B":"#6c5ce7","b":"#4a3fb0","G":"#5ee6c8","P":"#ff8fab"},"rows":[".....HHHHHH.....","..HHHHHHHHHHHH..","...hhhhhhhhhh...","....HHHHHHHH....","....WWWWWWWW....","...WWWWWWWWWW...","...GWKWWWWKWG...","...GGWWWWWWGG...","....WWWWWWWW....","...BBWWWWWWBB...","..BBBBBBBBBBBB..","..BbBBBBBBBBbB..","..BBbWWWWWWbBB..","..BBbWWWWWWbBB..","..BBbWWWWWWbBB..","...BBWWWWWWBB...","..BBBBBBBBBBBB..","..bBBBBBBBBBBb..","...BBBBBBBBBB...","...bbb....bbb..."]},"char_dawn":{"colors":{"W":"#fff6e8","K":"#1a1f3d","P":"#ff8fab","L":"#7bd88f","H":"#ffd166","h":"#ffe89a","B":"#fff3c4","b":"#e0b84c","Y":"#ffb84d"},"rows":["......L..L......",".....LL..LL.....","......LLLL......","....HHHHHHHH....","..HHHHHHHHHHHH..",".hHHHHHHHHHHHHh.","....WWWWWWWW....","....WWKWWKWW....",".....WWPPWW.....","....BBWWWWBB....","..BBBBBBBBBBBB..","..BBbYYBBYYbBB..","..BBbYYBBYYbBB..","...BBBBBBBBBB...","..BBBBBBBBBBBB..","..BBBBBBBBBBBB..","..bBBBBBBBBBBb..","...BBBBBBBBBB...","....BB....BB....","....KK....KK...."]},"char_lime":{"colors":{"W":"#fff6e8","K":"#1a1f3d","M":"#c9f7a8","m":"#7bd88f","B":"#2bb59c","b":"#177a68","S":"#e8f0ff","Y":"#ffd166"},"rows":[".....MMMMMM.....","....MMMMMMMM...S","...MMMMMMMMMM..S","...MmmKKKKmmM..S","...MMmKKKKmMM..S","...MMMMMMMMMM..S","....MMMMMMMM...S",".....MMMMMM....S","....BBWWWWBB...S","...BBBBBBBBBB..S","..BBBBBBBBBBBB.S","..BbBBBBBBBBbB.Y","..BbBBBBBBBBbBY.","...BBBBBBBBBB...","...BBBBBBBBBB...","..bBBBBBBBBBBb..","..bBBBBBBBBBBb..","...BBBB..BBBB...","...BBBB..BBBB...","...KKKK..KKKK..."]},"char_dusk":{"colors":{"W":"#fff6e8","K":"#1a1f3d","P":"#ff8fab","H":"#ff9f45","h":"#ffd166","C":"#c0562a","c":"#8a3f8f","B":"#5c3a8a","b":"#3f2666","Y":"#ffd166","T":"#8a5a2b"},"rows":[".....HHHHHH.....","....HhhHHhhH....","..HHHHHHHHHHHH..",".HHHHHHHHHHHHHH.","....WWWWWWWW....","....WWKWWKWW....",".....WWPPWW.....","....CCWWWWCC...T","...CCCCCCCCCC..T","..CCcCCCCCCcCC.T","..CCcBBBBBBcCC.T","..CCcBbYYbBcCC.T","..CCcBBBBBBcCC.T","...CCBBBBBBCC.T.","....BBBBBBBB..T.","....BB....BB..T.","....BB....BB.T..","....bb....bb....","...KKK....KKK..."]},"char_neon":{"colors":{"W":"#fff6e8","K":"#1a1f3d","H":"#7c4dd6","h":"#4a2fb0","G":"#5ee6c8","P":"#ff6bd6","B":"#1f2a6e","b":"#131b4d"},"rows":["..HH........HH..","..HHH......HHH..","...HHHHHHHHHH...","...HHHHHHHHHH...","...GGGGGGGGGG...","...GKKGGGGKKG...","...GGGGGGGGGG...","....HHHHHHHH....","....PPWWWWPP....","...BBBBBBBBBB...","..BBbBBBBBBbBB..","..BbGGGGGGGGbB..","..BbBBBBBBBBbB..","...BBBBBBBBBB...","...PPBBBBBBPP...","..BBBBBBBBBBBB..","..bBBBBBBBBBBb..","...BBBB..BBBB...","...bbbb..bbbb...","...KKKK..KKKK..."]},"char_starlet":{"colors":{"W":"#fff6e8","K":"#1a1f3d","P":"#ff8fab","Y":"#ffd166","H":"#b6a5ff","B":"#fff6e8","b":"#e0a32b"},"rows":[".......YY.......","..YY..YYYY..YY..",".......YY.......",".....HHHHHH.....","....HHHHHHHH....","...HHHHHHHHHH...","...HHWWWWWWHH...","...HHWKWWKWHH...","....HWWPPWWH....","....BBWWWWBB....","..BBBBBBBBBBBB..","..BbBBBBBBBBbB..","..bBBYYYYYYBBb..","..BBBBBBBBBBBB..","..BbBBBBBBBBbB..","..bBBBBBBBBBBb..","...BBBBBBBBBB...","...bBBBBBBBBb...","....BB....BB....","....KK....KK...."]},"char_aurora":{"colors":{"W":"#fff6e8","K":"#1a1f3d","P":"#ff8fab","H":"#1f7fb8","h":"#5ec8e8","w":"#5ee6c8","G":"#b6a5ff","B":"#2bb59c","b":"#177a68"},"rows":["................","ww....HHHH....ww","www..HHHHHH..www","ww...HHHHHH...ww","ww..HHhHHhHH..ww","w...HHHHHHHH...w","....HWWWWWWH....","....WWKWWKWW....",".....WWPPWW.....","...GGBBWWBBGG...","..GGGBBBBBBGGG..","..wGBbBBBBbBGw..","...GBBBBBBBBG...","...GGBBBBBBGG...","....BBBBBBBB....","...BBBBBBBBBB...","...bBBBBBBBBb...","....BBB..BBB....","....bbb..bbb....","....KKK..KKK...."]},"wep_star":{"colors":{"Y":"#ffd166","y":"#fff3b0","S":"#c8d6ff","s":"#8a9be0","G":"#5ee6c8"},"rows":[".......Y........","......YYY.......","..y...YYY...y...","...YYYYYYYYYY...","....yYYYYYYy....",".....yYYYYy.....","......yYYy......",".......SS.......",".......SS.......",".......SS.......",".......SS.......",".......SS.......",".......GG.......",".......ss.......",".......ss.......",".......ss......."]},"wep_mint":{"colors":{"L":"#8ff0c0","M":"#5ee6c8","m":"#2bb59c","Y":"#ffd166"},"rows":[".....LL..LL.....","....LLLLLLLL....","...LLLMMMMLLL...","...LLMMmmMMLL...","....LLMMMMLL....",".....MMmmMM.....",".......mm.......",".......mm.......","......YYYY......",".......mm.......",".......mm.......",".......mm.......",".......mm.......",".......mm.......",".......mm.......","......mmmm......"]},"wep_flame":{"colors":{"R":"#ff5c4d","O":"#ff9f45","Y":"#ffd166","B":"#7a4a2b"},"rows":[".......RR.......","..O...RRRR...O..",".....RROORR.....",".....RROORR.....","....RROYYORR....","....RROYYORR....",".....RROORR.....",".....RROORR.....",".....RROORR.....","..O...RROO...O..",".......RR.......",".....YYYYYY.....","......BBBB......","......BYYB......","......BBBB......",".......YY......."]},"wep_thunder":{"colors":{"M":"#c3ccdd","m":"#7d8aa3","Y":"#ffd166","B":"#8a5a2b","b":"#5c3a1a"},"rows":["...MMMMMMMMMM...","..MMMMMMMMMMMM..","..MMMMYYYMMMMM..","..MMMYYYMMMMMM..","..MMMMYYYMMMMM..","..MMMMMYYYMMMM..","...MMMMMMMMMM...",".......BB.......",".......BB.......","......YYYY......",".......bb.......",".......bb.......",".......bb.......",".......bb.......","......YYYY......",".......bb......."]},"wep_crystal":{"colors":{"P":"#ff8fab","C":"#5ee6c8","W":"#ffffff","c":"#2bb59c","S":"#6c5ce7","s":"#4a3fb0","Y":"#ffd166"},"rows":[".......PP.......","...P.PCWWCP.P...","....PCWWWWCP....",".....PCWWCP.....",".....PCCCCP.....","......PccP......",".......PP.......",".......SS.......",".......YY.......",".......SS.......",".......SS.......",".......ss.......",".......ss.......",".......YY.......",".......ss.......",".......ss......."]},"wep_dragon":{"colors":{"M":"#b8c0d4","m":"#7d8aa3","W":"#ffffff","G":"#ffd166","R":"#ff5c5c","B":"#7a2020","b":"#4a1010"},"rows":["......MMMM......",".....MMMMMM.....","..W..MMMMMM..W..",".....MmMMmM.....","..W..MMMMMM..W..",".....MmMMmM.....","..W..MMMMMM..W..",".....MmMMmM.....","..W..MMMMMM..W..",".....MmMMmM.....","......MMMM......","...GGGGRRGGGG...","....GGGGGGGG....","......BBBB......","......BbbB......","......GGGG......"]}};
  // 可复用的像素头像渲染（DOM 中用于角色/敌人/词灵/对话头像）
  function drawPortrait(canvas, kind) {

    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size); ctx.imageSmoothingEnabled = false;
    let def;
    if (kind === 'hero' || kind === 'char_mage' || kind === 'npc') def = HERO;
    else if (EXTRA_SPRITES[kind]) def = EXTRA_SPRITES[kind];
    else def = MONSTERS[kind] || MONSTERS.slime;
    const rows = def.rows, cols = Math.max(...rows.map((r) => r.length));
    const cell = Math.max(1, Math.floor(size / Math.max(cols, rows.length)));
    const ox = Math.floor((size - cols * cell) / 2), oy = Math.floor((size - rows.length * cell) / 2);
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c]; if (ch === '.' || !def.colors[ch]) continue;
      ctx.fillStyle = def.colors[ch]; ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
    }
  }

  // 3×5 像素字体（用于场景内飘字）
  const FONT = {
    A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
    C: ['.##', '#..', '#..', '#..', '.##'], D: ['##.', '#.#', '#.#', '#.#', '##.'],
    E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
    G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'],
    I: ['###', '.#.', '.#.', '.#.', '###'], J: ['..#', '..#', '..#', '#.#', '.#.'],
    K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
    M: ['#.#', '###', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'],
    O: ['.#.', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'],
    Q: ['.#.', '#.#', '#.#', '###', '..#'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
    S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
    U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
    W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
    2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'],
    4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
    6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
    8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.'],
    '+': ['...', '.#.', '###', '.#.', '...'], '-': ['...', '...', '###', '...', '...'],
    '!': ['.#.', '.#.', '.#.', '...', '.#.'], '?': ['##.', '..#', '.#.', '...', '.#.'],
    x: ['...', '#.#', '.#.', '#.#', '...'], '.': ['...', '...', '...', '...', '.#.'],
    ' ': ['...', '...', '...', '...', '...']
  };

  /* ------------------------------------------------------------------ *
   *  3. 主题配色与场景装饰
   * ------------------------------------------------------------------ */
  const THEME_ART = {
    daily: {
      sky: ['#63cfe6', '#8fe6ec', '#c7f6ea'], sun: '#ffe27a', sunGlow: '#fff3b8',
      far: '#7fb4cf', mid: '#4f9aa8', hillFar: '#3cb887', hillNear: '#2a9a6e',
      grass: '#3fbf7f', grassDark: '#2f9e6e', grassLight: '#6fdc9e',
      path: '#ecc680', pathDark: '#c99a57', tree: '#1f7a5a', treeLight: '#35b87c', trunk: '#7a4a2b',
      flowers: ['#ff8fab', '#ffd166', '#ffffff', '#ff9f45'], motif: 'cottage', skyType: 'day'
    },
    campus: {
      sky: ['#5fc4ef', '#8adcf7', '#c3f0f8'], sun: '#fff0a0', sunGlow: '#fff8cf',
      far: '#8aa8d9', mid: '#5f84b8', hillFar: '#4fbf8f', hillNear: '#35a576',
      grass: '#49c486', grassDark: '#33a06e', grassLight: '#7fe3ab',
      path: '#f0cf94', pathDark: '#c9a15e', tree: '#1f7a5a', treeLight: '#3cc287', trunk: '#7a4a2b',
      flowers: ['#ffd166', '#ffffff', '#ff8fab', '#a29bfe'], motif: 'school', skyType: 'day'
    },
    travel: {
      sky: ['#ff9d6c', '#ffc078', '#ffe3a8'], sun: '#fff0b0', sunGlow: '#ffd1a1',
      far: '#b06a8a', mid: '#8a5a8f', hillFar: '#6f8f6a', hillNear: '#4f7f5a',
      grass: '#5aa86e', grassDark: '#3f8a5a', grassLight: '#8fd08a',
      path: '#f2c98a', pathDark: '#c98f57', tree: '#2a6e5a', treeLight: '#4aa878', trunk: '#6a4028',
      flowers: ['#ffd166', '#ff8fab', '#fff6e8', '#ff7a45'], motif: 'mountains', skyType: 'dusk'
    },
    work: {
      sky: ['#3f4fa8', '#5f6fd0', '#8f9fe8'], sun: '#fff6d0', sunGlow: '#c9d4ff',
      far: '#2f3a78', mid: '#3a4a8f', hillFar: '#2f6f7a', hillNear: '#235a6a',
      grass: '#2f8a7a', grassDark: '#1f6a62', grassLight: '#4fb59a',
      path: '#c9a878', pathDark: '#9a7a52', tree: '#1a5a5a', treeLight: '#2a8a7a', trunk: '#5a3a2a',
      flowers: ['#ffd166', '#ff8fab', '#9b8cff', '#5ee6c8'], motif: 'city', skyType: 'night'
    }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ------------------------------------------------------------------ *
   *  4. 场景渲染器：逻辑分辨率 166×172（CSS 放大 2×，硬边像素）
   * ------------------------------------------------------------------ */
  const W = 166, H = 172;

  const NIGHT_ART = {
    daily: { sky: ['#1f2a5c', '#2b3a78', '#3d4f96'], sun: '#fff3c4', sunGlow: '#b9c8ff', far: '#33427a', mid: '#2a3768', hillFar: '#1f5a6a', hillNear: '#184a58', grass: '#1f6f66', grassDark: '#165a54', grassLight: '#3a9a88', path: '#b89468', pathDark: '#8a6a4a', tree: '#134a52', treeLight: '#1f7a72', trunk: '#5a3a2a', flowers: ['#ffb3c8', '#ffe08a', '#fff6e8', '#c9beff'], motif: 'cottage', skyType: 'night' },
    campus: { sky: ['#1b2d5e', '#263c7c', '#38539a'], sun: '#fff3c4', sunGlow: '#b9c8ff', far: '#3a4a86', mid: '#2c3a70', hillFar: '#1f5a6a', hillNear: '#184a58', grass: '#1f6f66', grassDark: '#165a54', grassLight: '#3a9a88', path: '#b89468', pathDark: '#8a6a4a', tree: '#134a52', treeLight: '#1f7a72', trunk: '#5a3a2a', flowers: ['#ffe08a', '#fff6e8', '#ffb3c8', '#c9beff'], motif: 'school', skyType: 'night' },
    travel: { sky: ['#2a2360', '#3a2f7a', '#584a9a'], sun: '#ffe9a8', sunGlow: '#b9c8ff', far: '#4a3a78', mid: '#3a2f68', hillFar: '#1f5a6a', hillNear: '#184a58', grass: '#1f6f66', grassDark: '#165a54', grassLight: '#3a9a88', path: '#b89468', pathDark: '#8a6a4a', tree: '#134a52', treeLight: '#1f7a72', trunk: '#5a3a2a', flowers: ['#ffe08a', '#ffb3c8', '#fff6e8', '#c9beff'], motif: 'mountains', skyType: 'night' },
    work: { sky: ['#141c48', '#1d285e', '#2c3a78'], sun: '#fff3c4', sunGlow: '#b9c8ff', far: '#24306a', mid: '#1c2658', hillFar: '#1a4f60', hillNear: '#134252', grass: '#1a5f5a', grassDark: '#124a48', grassLight: '#2f8a80', path: '#a8885f', pathDark: '#7a6045', tree: '#10404a', treeLight: '#1a6a68', trunk: '#4a3024', flowers: ['#ffe08a', '#ffb3c8', '#c9beff', '#8ff0df'], motif: 'city', skyType: 'night' }
  };

  class PixelWorld {
    setDark(v) { this.dark = !!v; if (this.dark && this.theme === 'daily') { /* keep same theme; art swapped in draw */ } }
    art() { return (this.dark ? NIGHT_ART : THEME_ART)[this.theme] || (this.dark ? NIGHT_ART : THEME_ART).daily; }
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      canvas.width = W; canvas.height = H;
      this.ctx.imageSmoothingEnabled = false;
      this.theme = 'daily';
      this.heroKind = 'char_mage';
      this.mode = 'title';           // 'title' | 'play'
      this.monsterKind = 'slime';
      this.monsterProgress = 0;
      this.monsterVisible = true;
      this.hideUntil = 0;
      this.enemyKind = 'slime'; this.enemyPhase = 1; this.enemyVisible = true; this.enemyFlash = 0; this.enemyKnock = 0; this.ultFlash = 0;
      this.mood = 'idle';            // 'idle' | 'happy' | 'sad' | 'cast'
      this.moodUntil = 0;
      this.flash = 0;                // 水晶受击闪白
      this.redFlash = 0;             // 全屏红闪
      this.shake = 0;
      this.time = 0;
      this.last = 0;
      this.ended = null;             // null | 'won' | 'lost'
      this.particles = [];
      this.texts = [];
      this.projectiles = [];
      this.confetti = [];
      this.sparkles = [];
      this.clouds = [
        { x: 20, y: 24, s: 1.0, v: 2.2 }, { x: 96, y: 38, s: 0.7, v: 1.4 }, { x: 140, y: 18, s: 0.85, v: 1.8 }
      ];
      this.fireflies = [];
      for (let i = 0; i < 7; i++) this.fireflies.push({ x: rnd(10, 156), y: rnd(70, 150), p: rnd(0, 6.28), v: rnd(0.6, 1.4) });
      this.spawnSparkles();
    }

    spawnSparkles() {
      for (let i = 0; i < 10; i++) {
        this.sparkles.push({ x: rnd(12, 150), y: rnd(8, 100), p: rnd(0, 6.28), v: rnd(0.8, 2.2), c: '#fff6d0' });
      }
    }

    setTheme(theme) { this.theme = THEME_ART[theme] ? theme : 'daily'; }
    setHeroKind(kind) { this.heroKind = (kind && (kind === 'char_mage' || EXTRA_SPRITES[kind])) ? kind : 'char_mage'; }
    setMode(mode) { this.mode = mode; this.ended = null; this.confetti = []; this.particles = []; this.texts = []; this.projectiles = []; this.enemyFlash = 0; this.enemyKnock = 0; this.redFlash = 0; this.ultFlash = 0; this.shake = 0; this.mood = 'idle'; this.enemyVisible = true; }
    setEnemy(kind, phase, visible) { this.enemyKind = (kind === 'boss' || MONSTERS[kind]) ? kind : 'slime'; if (phase) this.enemyPhase = phase; if (visible !== undefined) this.enemyVisible = visible; this.resetT = 0; }
    enemyPos() { return this.enemyKind === 'boss' ? { x: 128, y: 140, w: 48 } : { x: 132, y: 144, w: 28 }; }
    battleHit(opts = {}) {
      const pos = this.enemyPos(); const crit = !!opts.crit; const ult = !!opts.ult;
      const col = opts.color || '#5ee6c8';
      const fromX = 74, fromY = 122, tx = pos.x - 6, ty = pos.y - 16;
      this.projectiles.push({ x: fromX, y: fromY, tx, ty, t: 0, dur: ult ? 0.22 : 0.13, color: ult ? '#ffd166' : col, onHit: () => {
        this.poof(tx, ty, opts.enemyColor || '#6bcf63');
        this.sparkBurst(tx, ty, ult ? 18 : (crit ? 12 : 8), crit || ult ? '#ffd166' : col);
        this.enemyFlash = 0.22; this.enemyKnock = ult ? 9 : (crit ? 6 : 4); this.shake = Math.max(this.shake, ult ? 8 : (crit ? 5 : 2.5));
        if (opts.text) this.addText(opts.text, pos.x - (ult ? 18 : 10), pos.y - 48, ult ? '#ffd166' : (crit ? '#fff3a8' : '#fff6e8'), ult ? 3 : (crit ? 3 : 2));
        if (ult) this.addText('ULT!', 62, 80, '#ffd166', 2);
      } });
      if (ult) { this.ultFlash = 0.4; this.sparkBurst(70, 118, 16, '#ffd166'); }
      this.setMood('happy', 0.5);
    }
    enemyDie(opts = {}) {
      const pos = this.enemyPos();
      this.poof(pos.x - 4, pos.y - 16, opts.color || '#b39dff');
      this.sparkBurst(pos.x - 4, pos.y - 20, 14, '#ffd166');
      this.enemyVisible = false; this.enemyFlash = 0;
      for (let i = 0; i < 6; i++) { const a = rnd(-2.6, -0.6), sp = rnd(26, 52); this.particles.push({ x: pos.x, y: pos.y - 22, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 120, life: rnd(0.5, 0.9), max: 0.9, c: '#ffd166', s: 3 }); }
      if (opts.text) this.addText(opts.text, pos.x - 14, pos.y - 44, '#ffd166', 2);
    }
    playerHit(opts = {}) {
      this.redFlash = 0.55; this.shake = 8; this.flash = 0.3; this.setMood('sad', 0.9);
      this.crystalBurst();
      const pos = { x: 58, y: 126 };
      for (let i = 0; i < 10; i++) { const a = rnd(0, 6.28), sp = rnd(18, 42); this.particles.push({ x: pos.x, y: pos.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 14, g: 100, life: rnd(0.35, 0.6), max: 0.6, c: opts.color || '#ff5c7a', s: 3 }); }
      if (opts.text) this.addText(opts.text, 40, 90, '#ff5c7a', 2);
    }
    setMonster(kind, progress, visible) {
      this.monsterKind = MONSTERS[kind] ? kind : 'slime';
      this.monsterProgress = clamp(progress, 0, 1);
      if (visible !== undefined) this.monsterVisible = visible;
    }
    setMood(m, dur = 0.8) { this.mood = m; this.moodUntil = this.time + dur; }

    /* ---- 一次性特效 ---- */
    monPos(progress) {
      const p = clamp(progress == null ? this.monsterProgress : progress, 0, 1);
      return { x: Math.round(lerp(175, 98, p)), y: 152 };
    }
    trigger(kind, opts = {}) {
      const now = this.time;
      if (kind === 'correct') {
        const pos = this.monPos(opts.progress);
        this.projectiles.push({ x: 74, y: 122, tx: pos.x - 10, ty: pos.y - 20, t: 0, dur: 0.16,
          color: opts.review ? '#ffd166' : '#5ee6c8', onHit: () => {
            this.poof(pos.x - 12, pos.y - 18, opts.color || '#6bcf63');
            this.sparkBurst(pos.x - 12, pos.y - 22, 8, '#ffd166');
          } });
        if (opts.text) this.addText(opts.text, pos.x - 6, pos.y - 42, opts.textColor || '#ffe27a');
        if (opts.combo) this.addText(opts.combo, 58, 86, '#ff9f45', 1);
        this.monsterVisible = false;
        this.hideUntil = now + 0.42;
        this.setMood('happy', 0.7);
      } else if (kind === 'wrong') {
        const pos = this.monPos(opts.progress);
        this.poof(pos.x - 12, pos.y - 18, opts.color || '#b39dff');
        this.shake = 6; this.redFlash = 0.45; this.flash = 0.35;
        this.setMood('sad', 0.9);
        this.monsterVisible = false;
        this.hideUntil = now + 0.42;
        if (opts.text) this.addText(opts.text, 66, 84, '#ff5c7a');
      } else if (kind === 'miss') {
        this.shake = 8; this.redFlash = 0.6; this.flash = 0.5;
        this.setMood('sad', 1.0);
        this.crystalBurst();
        this.monsterVisible = false;
        this.hideUntil = now + 0.42;
        if (opts.text) this.addText(opts.text, 18, 86, '#ff5c7a');
      } else if (kind === 'win') {
        this.ended = 'won';
        this.setMood('happy', 3);
        this.confettiBurst();
      } else if (kind === 'lose') {
        this.ended = 'lost';
        this.setMood('sad', 3);
      } else if (kind === 'reset') {
        this.ended = null; this.confetti = []; this.particles = []; this.texts = []; this.projectiles = [];
        this.monsterVisible = true; this.hideUntil = 0; this.flash = 0; this.redFlash = 0; this.shake = 0;
        this.mood = 'idle';
      }
    }

    poof(x, y, color) {
      const palette = [color, '#fff6e8', '#ffd166', '#ff8fab', '#5ee6c8'];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + rnd(0, 0.4);
        const sp = rnd(24, 60);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18, g: 90, life: rnd(0.35, 0.65), max: 0.65,
          c: palette[i % palette.length], s: Math.random() < 0.4 ? 3 : 2 });
      }
    }
    sparkBurst(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(14, 40);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10, g: 20, life: rnd(0.3, 0.6), max: 0.6, c: color, s: 2 });
      }
    }
    crystalBurst() {
      for (let i = 0; i < 14; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(20, 55);
        this.particles.push({ x: 36, y: 116, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, g: 110, life: rnd(0.4, 0.8), max: 0.8,
          c: i % 2 ? '#5ee6c8' : '#ff5c7a', s: 2 });
      }
    }
    confettiBurst() {
      const cols = ['#ffd166', '#ff8fab', '#5ee6c8', '#a29bfe', '#7bd88f', '#fff6e8', '#ff9f45'];
      for (let i = 0; i < 70; i++) {
        this.confetti.push({ x: rnd(76, 166), y: rnd(-30, 10), vx: rnd(-22, 10), vy: rnd(18, 48), c: cols[i % cols.length], s: Math.random() < 0.5 ? 3 : 2, p: rnd(0, 6.28), sw: rnd(10, 26) });
      }
    }
    addText(text, x, y, color, scale) {
      this.texts.push({ text: String(text).toUpperCase(), x, y, color: color || '#fff6e8', scale: scale || 2, t: 0, dur: 1.15 });
    }

    update(dt) {
      this.time += dt;
      this.shake = Math.max(0, this.shake - dt * 26);
      this.flash = Math.max(0, this.flash - dt * 2.2);
      this.redFlash = Math.max(0, this.redFlash - dt * 1.8);
      this.enemyFlash = Math.max(0, this.enemyFlash - dt * 3);
      this.enemyKnock = Math.max(0, this.enemyKnock - dt * 40);
      this.ultFlash = Math.max(0, this.ultFlash - dt * 2.6);
      if (this.mood !== 'idle' && this.time > this.moodUntil) this.mood = 'idle';
      if (!this.monsterVisible) {
        this.monsterVisible = this.time >= this.hideUntil;
        if (this.monsterVisible) this.mood = 'idle';
      }
      for (const c of this.clouds) { c.x += c.v * dt; if (c.x > W + 26) c.x = -30; }
      for (const p of this.particles) {
        p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      }
      this.particles = this.particles.filter((p) => p.life > 0);
      for (const p of this.projectiles) {
        p.t += dt;
        if (p.t >= p.dur) { p.dead = true; if (p.onHit) p.onHit(); }
      }
      this.projectiles = this.projectiles.filter((p) => !p.dead);
      for (const t of this.texts) { t.t += dt; t.y -= dt * 14; }
      this.texts = this.texts.filter((t) => t.t < t.dur);
      for (const c of this.confetti) {
        c.vy += 26 * dt; c.x += (c.vx + Math.sin(c.p + this.time * 3) * c.sw) * dt; c.y += c.vy * dt;
      }
      this.confetti = this.confetti.filter((c) => c.y < H + 12);
    }

    /* ---- 绘制基础 ---- */
    rect(x, y, w, h, c) { this.ctx.fillStyle = c; this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

    spr(def, x, y, opts = {}) {
      const cell = opts.cell || 2;
      const { rows, colors } = def;
      const flip = !!opts.flip;
      const maxW = Math.max(...rows.map((r) => r.length));
      const flash = opts.flash;
      const ctx = this.ctx;
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === '.' || !colors[ch]) continue;
          const cx = x + (flip ? (maxW - 1 - c) : c) * cell;
          ctx.fillStyle = flash ? '#fff6e8' : colors[ch];
          ctx.fillRect(Math.round(cx), Math.round(y + r * cell), cell, cell);
        }
      }
      return { w: maxW * cell, h: rows.length * cell };
    }

    drawText(str, x, y, color, scale = 2, alpha = 1) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = alpha;
      const s = scale;
      let cx = Math.round(x);
      for (const raw of String(str)) {
        const ch = FONT[raw] || FONT[raw.toUpperCase()] || FONT[' '];
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 3; c++) {
            if (ch[r][c] === '#') {
              ctx.fillStyle = '#10162e';
              ctx.fillRect(cx + c * s + 1, Math.round(y) + r * s + 1, s, s);
              ctx.fillStyle = color;
              ctx.fillRect(cx + c * s, Math.round(y) + r * s, s, s);
            }
          }
        }
        cx += 4 * s;
      }
      ctx.restore();
    }
    textWidth(str, scale = 2) { return String(str).length * 4 * scale - scale; }

    /* ---- 背景 ---- */
    drawSky(art) {
      const bands = art.sky;
      const ys = [0, 26, 54, 86, 172];
      for (let i = 0; i < 3; i++) this.rect(0, ys[i], W, ys[i + 1] - ys[i], bands[i]);
      this.rect(0, 86, W, 90, bands[2]);
      // 像素抖动过渡带
      const ctx = this.ctx;
      for (let x = 0; x < W; x += 2) {
        if ((x / 2) % 2 === 0) { ctx.fillStyle = bands[1]; ctx.fillRect(x, 24, 2, 2); }
        if ((x / 2) % 2 === 1) { ctx.fillStyle = bands[2]; ctx.fillRect(x, 54, 2, 2); }
      }
    }

    drawSun(art) {
      const t = this.time;
      const night = art.skyType === 'night';
      const cx = this.theme === 'travel' ? 126 : 132;
      const cy = this.theme === 'travel' ? 44 : 28;
      const r = night ? 8 : (this.theme === 'travel' ? 13 : 10);
      const glow = night ? '#8f9fe8' : art.sunGlow;
      // 像素环形光晕
      this.ctx.save();
      this.ctx.globalAlpha = night ? 0.22 : 0.32;
      this.ctx.fillStyle = glow;
      for (let y = -r - 3; y <= r + 3; y++) {
        for (let x = -r - 3; x <= r + 3; x++) {
          const d2 = x * x + y * y;
          if (d2 > r * r && d2 <= (r + 2.4) * (r + 2.4)) this.ctx.fillRect(cx + x, cy + y, 1, 1);
        }
      }
      this.ctx.restore();
      // 像素圆
      for (let y = -r; y <= r; y++) {
        for (let x = -r; x <= r; x++) {
          if (x * x + y * y <= r * r) {
            this.ctx.fillStyle = (x + y < -r * 0.5 && !night) ? '#fffbe0' : art.sun;
            this.ctx.fillRect(cx + x, cy + y, 1, 1);
          }
        }
      }
      if (!night) {
        // 缓慢旋转的像素光芒
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.floor(t * 0.6) * 0.08;
          const len = 3 + (i % 2);
          const px = cx + Math.round(Math.cos(a) * (r + 5));
          const py = cy + Math.round(Math.sin(a) * (r + 5));
          this.rect(px - 1, py - 1, 3, 3, art.sunGlow);
        }
      } else {
        // 星星闪烁
        for (const s of this.sparkles) {
          if (Math.sin(this.time * s.v + s.p) > 0.35) this.rect(s.x, s.y, 2, 2, s.c);
        }
      }
    }

    drawCloud(x, y, s, color) {
      const w = Math.round(16 * s), h = Math.round(4 * s);
      this.rect(x, y, w, h + 2, color);
      this.rect(x + 3 * s, y - 2 * s, w - 8 * s, 2 * s + 2, color);
      this.rect(x + w * 0.3, y - 4 * s, w * 0.36, 4 * s, color);
      this.rect(x + w * 0.55, y - 2 * s, w * 0.3, 2 * s, color);
    }

    drawSkyThings(art) {
      const night = art.skyType === 'night';
      const cloudC = night ? '#6f7fd0' : (this.theme === 'travel' ? '#ffe0c2' : '#fff7e6');
      for (const c of this.clouds) this.drawCloud(c.x, c.y, c.s, cloudC);
      if (this.theme === 'travel') {
        // 热气球缓慢飘动
        const bx = Math.round(104 + Math.sin(this.time * 0.35) * 8);
        const by = Math.round(22 + Math.sin(this.time * 0.7) * 3);
        this.rect(bx, by, 10, 8, '#ff8fab');
        this.rect(bx + 2, by - 2, 6, 2, '#ff8fab');
        this.rect(bx + 1, by + 8, 8, 2, '#ffd166');
        this.rect(bx + 3, by + 3, 3, 4, '#fff6e8');
        this.rect(bx + 4, by + 12, 2, 2, '#7a4a2b');
        this.rect(bx + 2, by + 14, 6, 4, '#c99a57');
      }
    }

    drawFar(art) {
      const ctx = this.ctx;
      // 远山（阶梯像素轮廓）
      for (let layer = 0; layer < 2; layer++) {
        const base = layer === 0 ? 92 : 101;
        const col = layer === 0 ? art.far : art.mid;
        ctx.fillStyle = col;
        const seed = layer === 0 ? 0 : 2.1;
        for (let x = 0; x < W; x++) {
          const hgt = 12 + Math.round(Math.sin(x * 0.055 + seed) * 7 + Math.sin(x * 0.13 + seed * 2) * 4);
          ctx.fillRect(x, base - hgt, 1, 172 - (base - hgt));
        }
      }
      if (this.theme === 'travel') {
        // 雪山雪顶
        const peaks = [[46, 74], [118, 78], [84, 80]];
        for (const [px, py] of peaks) {
          this.rect(px - 5, py, 10, 4, '#fff6e8');
          this.rect(px - 3, py - 3, 6, 3, '#fff6e8');
          this.rect(px - 1, py - 5, 2, 2, '#fff6e8');
          this.rect(px - 2, py + 4, 4, 2, '#e6dcff');
        }
      }
    }

    drawHill(art) {
      const ctx = this.ctx;
      // 远坡
      for (let x = 0; x < W; x++) {
        const hgt = 9 + Math.round(Math.sin(x * 0.04 + 1.2) * 5);
        ctx.fillStyle = art.hillFar;
        ctx.fillRect(x, 108 - hgt, 1, 172 - (108 - hgt));
      }
      // 近坡/草地
      for (let x = 0; x < W; x++) {
        const hgt = 6 + Math.round(Math.sin(x * 0.05 + 4) * 3);
        ctx.fillStyle = art.grass;
        ctx.fillRect(x, 122 - hgt, 1, 172 - (122 - hgt));
      }
      // 草地纹理
      for (let i = 0; i < 26; i++) {
        const gx = (i * 37 + 11) % W;
        const gy = 128 + ((i * 13) % 38);
        this.rect(gx, gy, 4, 2, i % 3 === 0 ? art.grassLight : art.grassDark);
      }
    }

    drawMotif(art) {
      const m = art.motif;
      if (m === 'cottage') {
        // 小屋
        this.rect(8, 96, 22, 14, '#ffe9c9');
        this.rect(6, 92, 26, 4, '#ff6b6b');
        this.rect(10, 88, 18, 4, '#ff6b6b');
        this.rect(14, 84, 6, 4, '#c93458');
        this.rect(12, 100, 5, 5, '#5ec8e8');
        this.rect(22, 101, 5, 9, '#7a4a2b');
        this.rect(13, 101, 1, 5, '#fff6e8');
        this.rect(15, 103, 5, 1, '#fff6e8');
        this.rect(24, 86, 3, 6, '#8a93b8'); // 烟囱
        // 栅栏
        for (let x = 34; x < 58; x += 6) { this.rect(x, 108, 2, 7, '#fff6e8'); }
        this.rect(34, 110, 24, 2, '#fff6e8');
        // 小花
        for (let i = 0; i < 9; i++) this.flower(42 + i * 13, 136 + (i % 3) * 6, art.flowers[i % art.flowers.length]);
      } else if (m === 'school') {
        // 教学楼
        this.rect(8, 88, 30, 22, '#ffe9c9');
        this.rect(6, 84, 34, 5, '#ff8f5e');
        this.rect(16, 78, 14, 6, '#ffe9c9');
        this.rect(18, 74, 10, 4, '#ff6b6b');
        this.rect(20, 70, 2, 6, '#fff6e8');
        this.rect(23, 70, 5, 3, '#ff5c7a'); // 旗
        for (let i = 0; i < 4; i++) { this.rect(11 + i * 7, 94, 4, 5, '#5ec8e8'); this.rect(11 + i * 7, 102, 4, 5, '#5ec8e8'); }
        this.rect(21, 100, 5, 10, '#7a4a2b');
        this.rect(23, 80, 4, 4, '#fff6e8'); // 钟
        this.rect(24, 81, 1, 2, '#1a1f3d');
        for (let i = 0; i < 8; i++) this.flower(44 + i * 14, 138 + (i % 2) * 8, art.flowers[i % art.flowers.length]);
      } else if (m === 'mountains') {
        // 小帐篷和路牌
        this.rect(14, 104, 16, 8, '#ff8fab');
        this.rect(18, 98, 8, 6, '#ff8fab');
        this.rect(20, 100, 4, 4, '#fff6e8');
        this.rect(21, 108, 2, 6, '#7a4a2b');
        this.rect(38, 100, 2, 14, '#7a4a2b');
        this.rect(34, 100, 12, 5, '#ffd166');
        this.rect(36, 102, 6, 1, '#7a4a2b');
        for (let i = 0; i < 7; i++) this.flower(50 + i * 15, 140 + (i % 3) * 6, art.flowers[i % art.flowers.length]);
      } else if (m === 'city') {
        // 城市天际线
        const b = [[8, 86, 12, 46, '#3a4a8f'], [21, 76, 10, 56, '#2f3a78'], [32, 90, 9, 42, '#4a5aa8'], [42, 82, 8, 50, '#3a4a8f']];
        for (const [x, y, w, h, c] of b) {
          this.rect(x, y, w, h, c);
          for (let wy = y + 4; wy < y + h - 6; wy += 6) {
            for (let wx = x + 2; wx < x + w - 2; wx += 4) {
              if ((wx + wy) % 3 === 0) this.rect(wx, wy, 2, 3, '#ffd166');
              else if ((wx + wy) % 5 === 0) this.rect(wx, wy, 2, 3, '#5ee6c8');
            }
          }
        }
        this.rect(24, 70, 2, 8, '#2f3a78'); // 天线
        this.rect(23, 68, 4, 2, '#ff5c7a');
        // 路灯
        this.rect(62, 118, 2, 22, '#5c668c');
        this.rect(58, 116, 8, 3, '#ffd166');
        for (let i = 0; i < 6; i++) this.flower(50 + i * 17, 140 + (i % 2) * 7, art.flowers[i % art.flowers.length]);
      }
    }

    flower(x, y, color) {
      this.rect(x, y + 2, 2, 4, '#1f7a5a');
      this.rect(x - 2, y, 2, 2, color);
      this.rect(x + 2, y, 2, 2, color);
      this.rect(x, y - 2, 2, 2, color);
      this.rect(x, y, 2, 2, '#ffd166');
    }

    drawTrees(art) {
      const tree = (x, y, s = 1, pine = false) => {
        this.rect(x - 2 * s, y + 10 * s, 4 * s, 12 * s, art.trunk);
        if (pine) {
          this.rect(x - 8 * s, y + 6 * s, 16 * s, 5 * s, art.tree);
          this.rect(x - 6 * s, y, 12 * s, 6 * s, art.tree);
          this.rect(x - 4 * s, y - 6 * s, 8 * s, 6 * s, art.treeLight);
          this.rect(x - 1 * s, y - 10 * s, 2 * s, 4 * s, art.treeLight);
        } else {
          this.rect(x - 10 * s, y, 20 * s, 12 * s, art.tree);
          this.rect(x - 7 * s, y - 6 * s, 14 * s, 8 * s, art.tree);
          this.rect(x - 3 * s, y - 9 * s, 6 * s, 4 * s, art.treeLight);
          this.rect(x + 3 * s, y - 3 * s, 4 * s, 4 * s, art.treeLight);
          this.rect(x - 7 * s, y + 2 * s, 4 * s, 3 * s, art.treeLight);
        }
      };
      if (this.theme === 'travel') {
        tree(150, 106, 0.85, true);
        tree(66, 108, 0.7, true);
      } else if (this.theme === 'work') {
        tree(152, 108, 0.8, true);
      } else {
        tree(152, 106, 0.85, false);
        tree(68, 109, 0.65, false);
      }
      // 灌木
      this.rect(110, 126, 12, 5, art.tree);
      this.rect(113, 123, 6, 4, art.treeLight);
    }

    drawPath(art) {
      const p = art.path, d = art.pathDark;
      this.rect(20, 148, W - 20, 10, p);
      this.rect(26, 158, W - 26, 4, d);
      this.rect(20, 146, W - 20, 2, '#fff0c2');
      for (let i = 0; i < 11; i++) {
        this.rect(30 + i * 12, 150 + (i % 2) * 3, 5, 2, d);
      }
      this.rect(22, 160, 140, 2, art.grassDark);
    }

    drawShrine(art) {
      const glow = 0.5 + 0.5 * Math.sin(this.time * 2.6);
      const cx = 36, cy = this.mode === 'title' ? 130 : 116;
      // 光晕（块状）
      const gsz = 18 + Math.round(glow * 4);
      this.ctx.save();
      this.ctx.globalAlpha = 0.12 + glow * 0.10;
      this.rect(cx - gsz, cy - gsz - 6, gsz * 2, gsz * 2 + 12, '#5ee6c8');
      this.ctx.globalAlpha = 0.18 + glow * 0.12;
      this.rect(cx - gsz * 0.65, cy - gsz * 0.65 - 6, gsz * 1.3, gsz * 1.3 + 12, '#5ee6c8');
      this.ctx.restore();
      // 漂浮的小光点
      for (let i = 0; i < 4; i++) {
        const a = this.time * 1.4 + i * 1.57;
        const px = cx + Math.round(Math.cos(a) * (20 + i * 2));
        const py = cy - 12 + Math.round(Math.sin(a * 1.3 + i) * 10);
        this.rect(px, py, 2, 2, i % 2 ? '#d6fff7' : '#ffd166');
      }
      const flash = this.flash > 0.15;
      if (this.mode === 'title') {
        // 标题页：裁掉水晶顶部，让水晶、主角与词灵刚好落在标题与目标卡之间
        this.spr({ rows: CRYSTAL.rows.slice(8), colors: CRYSTAL.colors }, 18, 108, { cell: 2, flash });
      } else {
        this.spr(CRYSTAL, 18, 92, { cell: 2, flash });
      }
      if (flash) {
        // 裂纹感：受击时叠加红色像素
        this.rect(30, 104, 2, 8, '#ff5c7a');
        this.rect(34, 112, 2, 10, '#ff5c7a');
        this.rect(38, 100, 2, 6, '#ff5c7a');
      }
    }

    drawHero() {
      const bob = this.mode === 'play' ? Math.round(Math.sin(this.time * 3.2) * 1) : Math.round(Math.sin(this.time * 2.2) * 1.5);
      const hx = 40, hy = 114 + bob;
      // 影子
      this.ctx.save(); this.ctx.globalAlpha = 0.25;
      this.rect(hx + 2, 154, 28, 3, '#10162e');
      this.rect(hx + 6, 152, 20, 2, '#10162e');
      this.ctx.restore();
      const heroDef = this.heroKind === 'char_mage' ? HERO : (EXTRA_SPRITES[this.heroKind] || HERO);
      this.spr(heroDef, hx, hy, { cell: 2 });
      // 表情
      if (this.mood === 'happy') {
        this.rect(hx + 6, hy + 18, 4, 2, '#ff8fab');
        this.rect(hx + 22, hy + 18, 4, 2, '#ff8fab');
        this.rect(hx + 22, hy + 20, 4, 2, '#ff8fab');
        this.rect(hx + 6, hy + 20, 4, 2, '#ff8fab');
      } else if (this.mood === 'sad') {
        this.rect(hx + 22, hy + 22, 2, 4, '#5ec8e8'); // 泪滴
      }
      if (!this.heroKind || this.heroKind === 'char_mage' || this.heroKind === 'char_starlet') {
        // 魔法棒（星形杖头）
        const wx = hx + 30 + Math.round(Math.sin(this.time * 3.2) * 1.5);
        const wy = hy + 24 + bob;
        this.rect(wx, wy, 2, 10, '#c99a57');
        this.rect(wx + 2, wy - 2, 2, 4, '#c99a57');
        const sx = wx + 1, sy = wy - 10;
        this.rect(sx, sy - 2, 2, 8, '#ffd166');
        this.rect(sx - 2, sy, 6, 2, '#ffd166');
        this.rect(sx, sy, 2, 2, '#fffbe0');
        if (this.mood === 'happy' || this.mode === 'title') {
          const tw = 0.5 + 0.5 * Math.sin(this.time * 6);
          if (tw > 0.3) { this.rect(sx - 5, sy - 4, 2, 2, '#fffbe0'); this.rect(sx + 6, sy + 5, 2, 2, '#fffbe0'); }
        }
      }
    }

    drawMonster() {
      if (this.mode !== 'play') return;
      if (!this.monsterVisible) return;
      const pos = this.monPos();
      const p = this.monsterProgress;
      const kind = this.monsterKind;
      const def = MONSTERS[kind] || MONSTERS.slime;
      const cell = 2;
      const mh = def.rows.length * cell;
      const mw = Math.max(...def.rows.map((r) => r.length)) * cell;
      const bob = Math.round(Math.abs(Math.sin(this.time * (p > 0.72 ? 10 : 6))) * -3);
      const mx = Math.round(pos.x - mw / 2);
      const my = Math.round(pos.y - mh + bob);
      // 影子
      this.ctx.save(); this.ctx.globalAlpha = 0.25;
      this.rect(mx + 2, pos.y - 2, mw - 4, 3, '#10162e');
      this.ctx.restore();
      this.spr(def, mx, my, { cell });
      // 小脚/移动尘土
      if (Math.floor(this.time * 6) % 2 === 0) this.rect(mx - 3, pos.y - 2, 3, 2, '#fff6e8');
      // 逼近警告
      if (p > 0.72 && Math.floor(this.time * 5) % 2 === 0) {
        this.rect(mx + mw / 2 - 1, my - 14, 4, 8, '#ff5c7a');
        this.rect(mx + mw / 2 - 1, my - 5, 4, 3, '#ff5c7a');
        this.rect(mx + mw / 2 + 5, my - 10, 2, 2, '#ffd166');
      }
      // 血条? 不需要：怪物逼近由进度条显示
    }

    drawTitleCast() {
      if (this.mode !== 'title') return;
      // 标题页：两只小词灵在右侧蹦跳
      const bounce1 = Math.round(Math.abs(Math.sin(this.time * 2.6)) * -10);
      const bounce2 = Math.round(Math.abs(Math.sin(this.time * 2.6 + 1.6)) * -8);
      this.ctx.save(); this.ctx.globalAlpha = 0.25;
      this.rect(112, 152, 24, 3, '#10162e');
      this.rect(138, 152, 22, 3, '#10162e');
      this.ctx.restore();
      this.spr(MONSTERS.slime, 114, 134 + bounce1, { cell: 2 });
      this.spr(MONSTERS.ghost, 138, 127 + bounce2, { cell: 2 });
      // 小星星
      const tw = Math.sin(this.time * 3);
      if (tw > 0) { this.rect(126, 112, 2, 2, '#ffd166'); this.rect(150, 116, 2, 2, '#fff6e8'); }
      // 火萤
      for (const f of this.fireflies) {
        const fx = f.x + Math.sin(this.time * f.v + f.p) * 8;
        const fy = f.y + Math.cos(this.time * f.v * 0.8 + f.p) * 5;
        const a = 0.4 + 0.6 * Math.abs(Math.sin(this.time * 2 + f.p));
        this.ctx.save(); this.ctx.globalAlpha = a;
        this.rect(fx, fy, 2, 2, '#fff3a8');
        this.ctx.restore();
      }
    }

    drawEffects() {
      // 投射星弹
      for (const p of this.projectiles) {
        const k = clamp(p.t / p.dur, 0, 1);
        const x = lerp(p.x, p.tx, k);
        const y = lerp(p.y, p.ty, k) - Math.sin(k * Math.PI) * 10;
        this.rect(x - 2, y - 2, 4, 4, p.color);
        this.rect(x - 1, y - 1, 2, 2, '#fffbe0');
        this.rect(x - 5, y - 1, 2, 2, p.color);
        this.rect(x + 3, y - 1, 2, 2, p.color);
      }
      for (const p of this.particles) {
        const a = clamp(p.life / p.max, 0, 1);
        this.ctx.save(); this.ctx.globalAlpha = Math.min(1, a * 1.6);
        this.rect(p.x, p.y, p.s, p.s, p.c);
        this.ctx.restore();
      }
      for (const c of this.confetti) {
        this.rect(c.x, c.y, c.s, c.s + (Math.abs(Math.sin(c.p + this.time * 4)) > 0.7 ? 1 : 0), c.c);
      }
      for (const t of this.texts) {
        const a = clamp((t.dur - t.t) / 0.3, 0, 1);
        const pop = t.t < 0.1 ? 1 : 0;
        this.drawText(t.text, t.x, t.y - pop, t.color, t.scale, a);
      }
    }


    drawBattleEnemy() {
      if (!this.enemyVisible) return;
      const isBoss = this.enemyKind === 'boss';
      const def = isBoss ? MONSTERS.boss : (MONSTERS[this.enemyKind] || MONSTERS.slime);
      const cell = isBoss ? 3 : 2;
      const mh = def.rows.length * cell, mw = Math.max(...def.rows.map((r) => r.length)) * cell;
      const bob = Math.round(Math.sin(this.time * 2.4) * 1.5);
      const base = this.enemyPos();
      const x = Math.round(base.x - mw / 2 + this.enemyKnock);
      const y = Math.round(152 - mh + bob - (isBoss ? 2 : 0));
      this.ctx.save(); this.ctx.globalAlpha = 0.25;
      this.rect(x + 2, 151, mw - 4, 3, '#10162e'); this.ctx.restore();
      // Boss 阶段光环
      if (isBoss && this.enemyPhase >= 2) {
        const g = 0.25 + 0.15 * Math.sin(this.time * 6);
        this.ctx.save(); this.ctx.globalAlpha = g;
        this.rect(x - 4, y - 4, mw + 8, mh + 8, this.enemyPhase >= 3 ? '#ff5c7a' : '#ff9f45');
        this.ctx.restore();
        if (this.enemyPhase >= 3 && Math.floor(this.time * 8) % 2 === 0) { this.rect(x - 8, y - 10, 3, 3, '#ffd166'); this.rect(x + mw + 4, y - 4, 3, 3, '#ff5c7a'); }
      }
      this.spr(def, x, y, { cell, flash: this.enemyFlash > 0.05 });
      if (isBoss && this.enemyPhase >= 2) {
        // 愤怒标记
        const ex = x + mw / 2;
        this.rect(ex - 2, y - 12, 4, 7, this.enemyPhase >= 3 ? '#ff5c7a' : '#ffd166');
        this.rect(ex - 2, y - 3, 4, 3, this.enemyPhase >= 3 ? '#ff5c7a' : '#ffd166');
      }
    }

    draw() {
      const ctx = this.ctx;
      const art = (this.dark ? NIGHT_ART : THEME_ART)[this.theme] || (this.dark ? NIGHT_ART : THEME_ART).daily;
      ctx.save();
      if (this.shake > 0.2) {
        ctx.translate(Math.round(rnd(-this.shake, this.shake) * 0.5), Math.round(rnd(-this.shake, this.shake) * 0.5));
      }
      this.drawSky(art);
      this.drawSun(art);
      this.drawSkyThings(art);
      if (this.mode === 'title') ctx.translate(0, -46);
      this.drawFar(art);
      this.drawHill(art);
      this.drawMotif(art);
      this.drawTrees(art);
      this.drawPath(art);
      if (this.mode !== 'battle') this.drawShrine(art);
      this.drawHero();
      if (this.mode === 'title') this.drawTitleCast();
      else if (this.mode === 'battle') this.drawBattleEnemy();
      else this.drawMonster();
      this.drawEffects();
      ctx.restore();
      if (this.ultFlash > 0.02) {
        ctx.save(); ctx.globalAlpha = Math.min(0.45, this.ultFlash);
        this.rect(0, 0, W, H, '#ffd166');
        ctx.restore();
      }
      // 受击红闪（像素抖动边框）
      if (this.redFlash > 0.02) {
        ctx.save(); ctx.globalAlpha = Math.min(0.5, this.redFlash * 0.9);
        this.rect(0, 0, W, H, '#ff3d5a');
        ctx.restore();
      }
      // 顶部与底部暗角
      ctx.save(); ctx.globalAlpha = 0.16;
      this.rect(0, 0, W, 3, '#10162e'); this.rect(0, H - 3, W, 3, '#10162e');
      this.rect(0, 0, 3, H, '#10162e'); this.rect(W - 3, 0, 3, H, '#10162e');
      ctx.restore();
    }
  }

  window.PixelWorld = PixelWorld;
  window.PixelThemeArt = THEME_ART;
  window.PixelSprites = { portrait: drawPortrait, BOSS: MONSTERS.boss, MONSTERS, HERO, EXTRA_SPRITES };
})();
