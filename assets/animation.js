/* 山海无Young — 一镜到底 · 节目编排动画引擎 (vanilla SVG + JS) */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmt = (sec) => { sec = Math.max(0, Math.floor(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  const DURATION = 100;
  const RELAY_START = 52.3, RELAY_STEP = 1.28, OATH_START = 65.1;

  const ACTS = [
    { id: 'open',     no: '01', short: '开场先扬', name: '开场先扬', slot: '0:00–1:00', start: 0, end: 9, cam: '低机位推进 · 三色追光点亮', color: '#E8CD98' },
    { id: 'mountain', no: '02', short: '山队', name: '山队 · 5分钟', slot: '0:30–5:30', start: 9, end: 23, cam: '向左推近 · 六鼓成峰', color: '#66C7A5' },
    { id: 'sea',      no: '03', short: '海队', name: '海队 · 5分钟', slot: '5:30–10:30', start: 23, end: 37, cam: '右移环绕 · 绸浪展开', color: '#FF9D3B' },
    { id: 'young',    no: '04', short: 'Young队', name: 'Young队 · 5分钟', slot: '10:30–15:30', start: 37, end: 51, cam: '跟拍双狮 · 采青定点', color: '#FF7888' },
    { id: 'relay',    no: '05', short: '接力誓词', name: '智囊10人 · 接力誓词', slot: '15:30–17:30 · 2′', start: 51, end: 69, cam: '拉远 · 10人一字排开', color: '#E8CD98' },
    { id: 'leader',   no: '06', short: 'LEADER', name: '大区 LEADER · 2分钟业务宣读', slot: '17:30–19:30 · 2′', start: 69, end: 84, cam: '绕至正中 · 60人三排合拢', color: '#E8CD98' },
    { id: 'finale',   no: '07', short: '再扬', name: '再扬 · 全员齐誓', slot: '19:30–20:00 + 合影缓冲', start: 84, end: 100, cam: '升空拉远 · 60人成光', color: '#FFE2A8' }
  ];

  const OPEN_FRONT = new Set([0, 15, 30, 44, 55, 56, 57, 58]);
  const TEAM_LEADS = new Set([0, 15, 30]);

  const OPEN_LINES = [
    '山是广西的山——像赫双妥，是我们业务的基石；',
    '海是海南的海——像伊赫莱，我们迈出征途奔赴大海；',
    'Young是广东Young——像伊赫达，我们无畏无惧，未来无Young。'
  ];
  const RELAY_LINES = [
    '山为基：赫双妥双靶合璧，守住HER2+全程基本盘。',
    '海为途：伊赫莱精准破局，闯过HR+耐药暗礁。',
    'Young为来：伊赫达轻装前行，让患者更快回归生活。',
    '桂林手鼓，擂响质量第一的承诺。',
    '海南共舞，跳出三地协同的节奏。',
    '广东醒狮，采下健康中国的青。',
    '三地一条链：研发、原料、临床，环环相扣。',
    '三队一条心：合规、质量、患者，事事为先。',
    '管理一条令：资源向一线，决策向患者。',
    '十人一接力：山为基｜海为途｜Young未来。'
  ];

  const CAPTIONS = [];
  const add = (t0, t1, sp, kind, text, cue) => CAPTIONS.push({ t0, t1, sp, kind, text, cue });

  // 01 OPENING 0–9
  add(0, 1.3, '舞台', '开场动作', '5名旗手 + 三队领队冲台！', '其余52人原位列队；三色追光同时点亮；全员齐喊开场词。');
  add(1.3, 3.6, '全员', '开场词 1 / 3', OPEN_LINES[0], '台上8人领喊 · 其余52人齐喊 · 三色旗阵展开');
  add(3.6, 5.9, '全员', '开场词 2 / 3', OPEN_LINES[1], '海队领队挥旗 · 全场齐喊 · 第一道橙光推开');
  add(5.9, 9.0, '全员', '开场词 3 / 3', OPEN_LINES[2], '0:30 鼓点起 · 山队起鼓入势（与开场叠接30″）');

  // 02 MOUNTAIN 9–23
  add(9.0, 10.8, '舞台', '山队 · 桂林', '桂林手鼓 × 山歌｜赫双妥「业务基石」', '场位：山队15人上前；其余45人在后区。领队1 · 手鼓6 · 山歌4 · 队形/和声4。');
  add(10.8, 13.4, '领', '诗韵 1 / 4', '山歌起，手鼓擂，双靶合璧固基石；', '山队领队领诵 · 六鼓成峰，第一拍落下');
  add(13.4, 16.0, '领', '诗韵 2 / 4', '赫双妥，稳如山——', '尾音拉长 · 落重鼓 · 鼓阵向两侧展开');
  add(16.0, 18.7, '全', '诗韵 3 / 4', 'HER2+全程护平安！', '本队15人齐和 · 绿光扫过全场');
  add(18.7, 23.0, '全', '诗韵 4 / 4', '业务基石，稳如山！', '同时举拳/举手牌定格1拍 · 5:30 交海队');

  // 03 SEA 23–37
  add(23.0, 24.8, '舞台', '海队 · 海南', '海南共同舞｜伊赫莱「征途大海」', '场位：海队15人上前；其余45人在后区。领队1 · 共同舞10 · 和声4；鼓、锣在两侧开道。');
  add(24.8, 27.4, '领', '诗韵 1 / 4', '共同舞，千重浪，精准破局万里航；', '鼓、锣开道 · 10人成浪 · 橙绸翻涌');
  add(27.4, 29.9, '领', '诗韵 2 / 4', '伊赫莱，打突变——', '鼓点重拍 · 舞阵向中收束');
  add(29.9, 32.5, '全', '诗韵 3 / 4', 'HR+耐药不设防！', '本队15人齐和 · 橙光回扫');
  add(32.5, 37.0, '全', '诗韵 4 / 4', '征途大海，破浪行！', '展臂／划浪定格 · 10:30 交棒 Young队');

  // 04 YOUNG 37–51
  add(37.0, 38.8, '舞台', 'Young队 · 广东', '广东醒狮 × 伊赫达「未来无Young」', '场位：Young队15人上前；其余45人在后区。领队1 · 醒狮4 · 锣鼓3 · 舞阵/采青7。');
  add(38.8, 41.4, '领', '诗韵 1 / 4', '醒狮跃，采青来，轻装逐梦向未来；', '双狮跃场 · 锣鼓镲齐鸣 · 红灯笼与金彩落下');
  add(41.4, 44.0, '领', '诗韵 2 / 4', '伊赫达，轻装行——', '双狮探青 · 鼓点收紧');
  add(44.0, 46.6, '全', '诗韵 3 / 4', '山海无Young更精彩！', '本队15人齐和 · 红金彩带扬起');
  add(46.6, 51.0, '全', '诗韵 4 / 4', '未来无Young，轻装行！', '醒狮／全队定格 · 15:30 准时清出中线');

  // 05 RELAY 51–69
  add(51.0, RELAY_START, '舞台', '智囊10人 · 接力誓词', '10人一字排开，每人一步一句，句间鼓点；最后齐誓。', '场位：10人踩1–10号位；其余50人后区列队。净时2′，含上下场按3′排练。');
  RELAY_LINES.forEach((line, i) => {
    add(RELAY_START + i * RELAY_STEP, RELAY_START + (i + 1) * RELAY_STEP, pad2(i + 1), '智囊接力 · ' + (i + 1) + ' / 10', line, '第' + (i + 1) + '步｜' + (i + 1) + '号上前一步 · 鼓点落下 · 其余待命');
  });
  add(OATH_START, 69.0, '全员', '齐誓 · 登台60人', '全员山海无Young，精准有光；三产品同心，一个答案——让患者有光！', '10人领誓 · 其余50人齐跟 · 登台60人齐声');

  // 06 LEADER 69–84
  add(69.0, 70.2, '舞台', 'LEADER 独诵 · 六段', '山—海—Young 三产品蓝图，全员合拢。', '场位：60人三排合拢，LEADER中线独诵；第6段全员不接。');
  add(70.2, 72.3, 'LEADER', '台词节选 · 第1段', '全体同仁：山海无Young，是我们对HR+/HER2+的作战图。', '独诵 · 目光扫全场 · 段间停1–2拍');
  add(72.3, 74.4, 'LEADER', '台词节选 · 第2段', '山，是业务基石——', '赫双妥 · 双靶合璧、皮下合一 · 守住HER2+全程治疗基本盘');
  add(74.4, 76.5, 'LEADER', '台词节选 · 第3段', '海，是征途大海——', '伊赫莱 · 精准打突变、破耐药 · 打开HR+精准治疗新航道');
  add(76.5, 78.6, 'LEADER', '台词节选 · 第4段', 'Young，是未来无Young——', '伊赫达 · 轻装前行 · 让患者更快回归生活，让治疗更有温度');
  add(78.6, 81.2, 'LEADER', '台词节选 · 第5段', '把基石筑得更牢，把大海闯得更宽，把未来做得更Young！', '山、海、Young 三地一条链；三产品一条心 · 三件事');
  add(81.2, 84.0, 'LEADER', '台词节选 · 第6段', '全员就位——山海无Young，精准有光！', '以患者为中心，以质量为零缺陷，以合规为底线 · 仍为LEADER独诵，全员不接');

  // 07 FINALE 84–100
  add(84.0, 85.5, '舞台', '再扬 · 全员齐誓', '全员已合拢，不再走位；LEADER 领喊。', '19:30–20:00 舞台30″ ｜ 20:00–20:30 合影缓冲30″ ｜ 20:30 退场');
  add(85.5, 86.3, '领', '一领', '山为基！', 'LEADER 领喊 · 山队列灯');
  add(86.3, 87.6, '全', '一和', '赫双妥稳如山！', '登台60人齐喊 · 绿色音浪');
  add(87.6, 88.4, '领', '一领', '海为途！', 'LEADER 领喊 · 海队列灯');
  add(88.4, 89.7, '全', '一和', '伊赫莱破浪行！', '登台60人齐喊 · 橙色音浪');
  add(89.7, 90.5, '领', '一领', 'Young为来！', 'LEADER 领喊 · Young队列灯');
  add(90.5, 91.8, '全', '一和', '伊赫达轻装进！', '登台60人齐喊 · 红色音浪');
  add(91.8, 93.6, '全', '齐喊', '山海无Young，精准有光！', '三组领和连喊，不停顿');
  add(93.6, 98.8, '全', '齐喊 · 收束', '粤桂琼同心，三产品同行；HR+/HER2+，一个答案——让患者有光！', '末句拉长 · 举拳／举旗 · 19:50 进入定格（约10″）');
  add(98.8, 100.01, '舞台', '20:00 定格', '20:00 定格｜20:00–20:30 合影缓冲', '20:00 硬收口 · 音乐收尾 · 合影 → 20:30 退场');

  // ---------- actor metadata ----------
  const COLORS = {
    g: { body: '#2F9F7C', stroke: '#FFF2D6', halo: '#6BE0B8', core: '#BDF7E3' },
    o: { body: '#FF8A1E', stroke: '#FFF1D4', halo: '#FFBE66', core: '#FFE6B3' },
    r: { body: '#E63E52', stroke: '#FFEAD4', halo: '#FF8B98', core: '#FFD2C8' },
    gold: { body: '#E3C58B', stroke: '#FFF6DA', halo: '#FFD887', core: '#FFF7E3' },
    leader: { body: '#FFF3D0', stroke: '#FFE2A3', halo: '#FFE0A3', core: '#C8102E' }
  };
  const ACTORS = [];
  for (let i = 0; i < 60; i++) {
    let group, role, team = null;
    if (i < 15) { team = 'g'; group = 'g'; role = i === 0 ? 'lead' : i <= 6 ? 'drum' : i <= 10 ? 'singer' : 'chorus'; }
    else if (i < 30) { team = 'o'; group = 'o'; role = i === 15 ? 'lead' : i <= 25 ? 'dance' : 'chorus'; }
    else if (i < 45) { team = 'r'; group = 'r'; role = i === 30 ? 'lead' : i <= 34 ? 'lion' : i <= 37 ? 'perc' : i === 44 ? 'flag' : 'array'; }
    else if (i < 55) { group = 'gold'; role = 'relay'; }
    else if (i < 59) { group = 'gold'; role = 'flag'; }
    else { group = 'leader'; role = 'leader'; }
    ACTORS.push({ i, group, role, team });
  }

  // ---------- formations ----------
  const F = {};
  const openBase = {};
  [[0, 470], [15, 800], [30, 1130]].forEach(([start, cx]) => {
    for (let k = 0; k < 15; k++) {
      const row = Math.floor(k / 5), col = k % 5;
      openBase[start + k] = { x: cx + (col - 2) * 38, y: 668 + row * 42 };
    }
  });
  for (let k = 0; k < 10; k++) openBase[45 + k] = { x: 800 + (k - 4.5) * 46, y: 610 };
  openBase[55] = { x: 400, y: 565 }; openBase[56] = { x: 455, y: 610 };
  openBase[57] = { x: 1145, y: 610 }; openBase[58] = { x: 1200, y: 565 };
  openBase[59] = { x: 800, y: 538 };
  F.openBase = openBase;
  F.openFront = Object.assign({}, openBase, {
    0: { x: 690, y: 805 }, 15: { x: 800, y: 810 }, 30: { x: 910, y: 805 },
    56: { x: 590, y: 760 }, 57: { x: 700, y: 744 }, 55: { x: 800, y: 728 }, 58: { x: 900, y: 744 }, 44: { x: 1010, y: 760 }
  });

  function support45(activeStart) {
    const out = {};
    const ids = [];
    for (let i = 0; i < 45; i++) if (!(i >= activeStart && i < activeStart + 15)) ids.push(i);
    ids.push(...range(45, 59));
    ids.forEach((id, k) => { const row = Math.floor(k / 15), col = k % 15; out[id] = { x: 800 + (col - 7) * 62, y: 544 + row * 40 }; });
    return out;
  }
  F.mountain = Object.assign(support45(0), {
    0: { x: 800, y: 800 },
    1: { x: 650, y: 764 }, 2: { x: 704, y: 720 }, 3: { x: 756, y: 681 }, 4: { x: 844, y: 681 }, 5: { x: 896, y: 720 }, 6: { x: 950, y: 764 },
    7: { x: 545, y: 766 }, 8: { x: 602, y: 724 }, 9: { x: 998, y: 724 }, 10: { x: 1055, y: 766 },
    11: { x: 485, y: 792 }, 12: { x: 527, y: 792 }, 13: { x: 1073, y: 792 }, 14: { x: 1115, y: 792 }
  });
  F.sea = Object.assign(support45(15), {
    15: { x: 800, y: 800 },
    16: { x: 570, y: 780 }, 17: { x: 630, y: 748 }, 18: { x: 690, y: 722 }, 19: { x: 755, y: 705 }, 20: { x: 825, y: 705 },
    21: { x: 890, y: 722 }, 22: { x: 950, y: 748 }, 23: { x: 1010, y: 780 }, 24: { x: 700, y: 797 }, 25: { x: 900, y: 797 },
    26: { x: 500, y: 748 }, 27: { x: 545, y: 720 }, 28: { x: 1055, y: 720 }, 29: { x: 1100, y: 748 }
  });
  F.young = Object.assign(support45(30), {
    30: { x: 800, y: 800 },
    31: { x: 640, y: 775 }, 32: { x: 660, y: 775 }, 33: { x: 940, y: 775 }, 34: { x: 960, y: 775 },
    35: { x: 480, y: 795 }, 36: { x: 530, y: 822 }, 37: { x: 1110, y: 800 },
    38: { x: 570, y: 720 }, 39: { x: 640, y: 700 }, 40: { x: 710, y: 686 }, 41: { x: 890, y: 686 }, 42: { x: 960, y: 700 }, 43: { x: 1030, y: 720 }, 44: { x: 1100, y: 742 }
  });
  // relay
  F.relay = {};
  const relayRows = [
    { ids: [...range(0, 14), 55, 56], y: 536, x0: 304, x1: 1296 },
    { ids: [...range(15, 29), 57, 58], y: 579, x0: 272, x1: 1328 },
    { ids: [...range(30, 44), 59], y: 622, x0: 275, x1: 1325 }
  ];
  relayRows.forEach(row => row.ids.forEach((id, k) => { F.relay[id] = { x: row.x0 + (row.x1 - row.x0) * k / (row.ids.length - 1), y: row.y }; }));
  for (let k = 0; k < 10; k++) F.relay[45 + k] = { x: 440 + k * 80, y: 786 };
  // leader rows
  F.leader = {};
  for (let k = 0; k < 15; k++) { const x = 800 + (k - 7) * 40; F.leader[k] = { x, y: 598 }; F.leader[15 + k] = { x, y: 643 }; F.leader[30 + k] = { x, y: 688 }; }
  [...range(45, 54), 55, 56, 57, 58].forEach((id, k) => { F.leader[id] = { x: 800 + (k - 6.5) * 40, y: 733 }; });
  F.leader[59] = { x: 800, y: 803 };
  // finale rings
  F.finale = {};
  const ring = (ids, rx, ry, cy) => ids.forEach((id, j) => { const a = (-90 + j * 360 / ids.length) * Math.PI / 180; F.finale[id] = { x: 800 + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }; });
  ring([...range(30, 44), ...range(0, 14)], 560, 220, 650);
  ring([...range(15, 29), 55, 56, 57], 395, 155, 655);
  ring([...range(45, 54), 58], 228, 94, 655);
  F.finale[59] = { x: 800, y: 650 };

  const FORM_KEYS = [
    [0, 'openBase'], [0.9, 'openBase'], [2.4, 'openFront'], [7.4, 'openFront'], [9.2, 'mountain'],
    [22.2, 'mountain'], [23.8, 'sea'], [36.2, 'sea'], [37.8, 'young'], [50.2, 'young'], [51.8, 'relay'],
    [68.4, 'relay'], [70.0, 'leader'], [82.8, 'leader'], [85.0, 'finale'], [100.0, 'finale']
  ];
  const BOUNDS = [9, 23, 37, 51, 69, 84];
  function weightsAt(t) {
    const w = new Array(7).fill(0);
    let idx = 0;
    for (let i = 0; i < ACTS.length; i++) if (t >= ACTS[i].start) idx = i;
    w[idx] = 1;
    for (let j = 0; j < BOUNDS.length; j++) {
      const B = BOUNDS[j];
      if (Math.abs(t - B) < 0.7) {
        const u = smooth((t - (B - 0.7)) / 1.4);
        w.fill(0); w[j] = 1 - u; w[j + 1] = u; break;
      }
    }
    return w;
  }
  function formationAt(t) {
    for (let i = 0; i < FORM_KEYS.length - 1; i++) {
      const a = FORM_KEYS[i], b = FORM_KEYS[i + 1];
      if (t >= a[0] && t <= b[0]) {
        if (a[1] === b[1]) return F[a[1]];
        const u = smooth((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
        const out = new Array(60);
        for (let k = 0; k < 60; k++) out[k] = { x: lerp(F[a[1]][k].x, F[b[1]][k].x, u), y: lerp(F[a[1]][k].y, F[b[1]][k].y, u) };
        return out;
      }
    }
    return F.finale;
  }

  // ---------- dynamic poses ----------
  function lionPose(k, t) {
    if (k === 0) return { x: 650 + Math.sin(t * 1.15) * 23, y: 768 - Math.abs(Math.sin(t * 3.1)) * 8, rot: -8 + Math.sin(t * 2.2) * 5, s: 1 };
    return { x: 950 - Math.sin(t * 1.15) * 23, y: 768 - Math.abs(Math.sin(t * 3.1 + 1.1)) * 8, rot: 8 + Math.sin(t * 2.2 + 1.2) * 5, s: 1 };
  }
  function speakerAt(t) {
    if (t < RELAY_START || t >= RELAY_START + 10 * RELAY_STEP) return -1;
    return Math.min(9, Math.floor((t - RELAY_START) / RELAY_STEP));
  }
  function focusAt(i, w, t) {
    let f = 0;
    for (let s = 0; s < 7; s++) {
      let v;
      if (s === 0) v = OPEN_FRONT.has(i) ? 1 : 0.58;
      else if (s === 1) v = i < 15 ? 1 : 0.28;
      else if (s === 2) v = i >= 15 && i < 30 ? 1 : 0.28;
      else if (s === 3) v = i >= 30 && i < 45 ? 1 : 0.28;
      else if (s === 4) v = i >= 45 && i < 55 ? 0.98 : 0.30;
      else if (s === 5) v = 0.9;
      else v = 1;
      f += w[s] * v;
    }
    if (w[4] > 0) {
      const oath = smooth((t - (OATH_START - 0.25)) / 0.55);
      if (!(i >= 45 && i < 55)) f = lerp(f, 0.93, oath * w[4]);
    }
    return clamp(f, 0, 1);
  }
  function positionsAt(t, w) {
    const base = formationAt(t);
    const pos = new Array(60);
    for (let i = 0; i < 60; i++) pos[i] = { x: base[i].x, y: base[i].y };
    const wM = w[1], wS = w[2], wY = w[3], wR = w[4], wL = w[5], wF = w[6], wO = w[0];

    // Young lion actors follow the lion props when Young is active
    if (wY > 0.001) {
      const L = lionPose(0, t), R = lionPose(1, t);
      const targets = [[31, L.x - 9, L.y], [32, L.x + 9, L.y], [33, R.x - 9, R.y], [34, R.x + 9, R.y]];
      for (const [i, x, y] of targets) { pos[i].x = lerp(pos[i].x, x, wY); pos[i].y = lerp(pos[i].y, y, wY); }
    }
    // Relay: one by one, step forward
    const stepFade = 1 - smooth((t - 68.4) / 1.2);
    for (let k = 0; k < 10; k++) {
      const st = RELAY_START + k * RELAY_STEP;
      const p = smooth((t - (st - 0.08)) / 0.32) * stepFade;
      pos[45 + k].y -= 28 * p;
    }
    // mountain: drummers / whole team alive
    if (wM > 0) {
      for (let i = 1; i <= 14; i++) pos[i].y += Math.sin(t * 3.4 + i * 0.6) * 1.8 * wM;
      pos[0].y += Math.sin(t * 3.4) * 1.2 * wM;
    }
    // sea: dancers sway in waves
    if (wS > 0) {
      for (let i = 16; i <= 25; i++) { pos[i].x += Math.sin(t * 1.65 + i * 0.72) * 6.5 * wS; pos[i].y += Math.cos(t * 1.65 + i * 0.72) * 2.2 * wS; }
      for (let i of [26, 27, 28, 29]) pos[i].y += Math.sin(t * 1.65 + i * 0.5) * 1.5 * wS;
    }
    // young: array slight bounce and lion orbit motion handled above
    if (wY > 0) {
      for (let i = 38; i <= 44; i++) pos[i].y += Math.sin(t * 3.0 + i * 0.7) * 1.8 * wY;
      for (let i = 35; i <= 37; i++) pos[i].x += Math.sin(t * 3.0 + i) * 2.2 * wY;
    }
    // leader: rows breathe
    if (wL > 0) {
      for (let i = 0; i < 59; i++) pos[i].y += Math.sin(t * 1.85 + i * 0.38) * 1.1 * wL;
    }
    // finale: circular breathing / pulse
    if (wF > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
      for (let i = 0; i < 60; i++) pos[i].y += Math.sin(t * 3.2 + i * 0.48) * (1.9 + 0.8 * pulse) * wF;
    }
    if (wO > 0) {
      for (let i of OPEN_FRONT) pos[i].y += Math.sin(t * 4.2 + i * 0.9) * 1.4 * wO;
    }
    // gentle idle bob everywhere
    for (let i = 0; i < 60; i++) pos[i].y += Math.sin(t * 2.0 + i * 0.61) * 0.8;
    return pos;
  }

  // ---------- camera (continuous; no cuts) ----------
  function camForAct(act, u) {
    switch (act.id) {
      case 'open': return { x: 800, y: 468 - 4 * smooth(u), z: 1.0 + 0.035 * smooth(u) };
      case 'mountain': return { x: 790 + 22 * smooth(u), y: 500 - 9 * smooth(u), z: 1.12 + 0.045 * smooth(u) };
      case 'sea': return { x: 830 - 36 * smooth(u), y: 494 + 6 * smooth(u), z: 1.16 - 0.035 * smooth(u) };
      case 'young': return { x: 812 - 20 * smooth(u), y: 494 + 6 * smooth(u), z: 1.16 - 0.035 * smooth(u) };
      case 'relay': return { x: 800, y: 486 - 4 * smooth(u), z: 1.01 + 0.04 * smooth(u) };
      case 'leader': return { x: 800, y: 464 - 8 * smooth(u), z: 1.0 + 0.055 * smooth(u) };
      case 'finale': return { x: 800, y: 450 - 2 * Math.sin(Math.PI * u), z: 1.0 + 0.055 * Math.sin(Math.PI * u) };
    }
    return { x: 800, y: 450, z: 1 };
  }
  function cameraAt(t, w) {
    let x = 0, y = 0, z = 0;
    for (let s = 0; s < 7; s++) {
      if (w[s] <= 0) continue;
      const a = ACTS[s];
      const u = clamp((t - a.start) / (a.end - a.start), 0, 1);
      const c = camForAct(a, u);
      x += c.x * w[s]; y += c.y * w[s]; z += c.z * w[s];
    }
    // tiny breathing drift; keeps the single take alive
    x += Math.sin(t * 0.3) * 2.0;
    y += Math.cos(t * 0.24) * 1.4;
    return { x, y, z };
  }

  // ---------- build actors ----------
  const actorsLayer = $('#actors'), propsLayer = $('#props'), fxBack = $('#fxBack'), fxFront = $('#fxFront');
  const actorEls = [];
  for (let i = 0; i < 60; i++) {
    const a = ACTORS[i], c = COLORS[a.group];
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'actor');
    g.setAttribute('data-i', String(i));
    let inner = '<ellipse class="a-shadow" cx="0" cy="2" rx="13" ry="4.2" fill="#000" opacity=".32"/>' +
      '<circle class="a-halo" cx="0" cy="-25" r="28" fill="' + c.halo + '" opacity=".17"/>' +
      '<path class="a-body" d="M -9.5 0 C -13 -8 -12.5 -18 -8 -25 C -4 -31.5 4 -31.5 8 -25 C 12.5 -18 13 -8 9.5 0 Z" fill="' + c.body + '" stroke="' + c.stroke + '" stroke-width="2.1" stroke-linejoin="round"/>' +
      '<circle class="a-head" cx="0" cy="-38" r="7.6" fill="#FFF2D7"/>' +
      '<circle class="a-core" cx="0" cy="-18" r="2.5" fill="' + c.core + '"/>';
    if (TEAM_LEADS.has(i) || i === 59) inner += '<path class="a-crown" d="M -8 -48 L -4 -56 L 0 -50 L 4 -56 L 8 -48 Z" fill="#F4D69A"/>';
    g.innerHTML = inner;
    actorsLayer.appendChild(g);
    actorEls.push(g);
  }

  // ---------- flags ----------
  const FLAG_INFO = {
    55: { label: '山海', fill: '#FFF8E8', ink: '#0B251E', fs: 16, stroke: '#E8CD98' },
    56: { label: '山', fill: '#2B7D63', ink: '#FFF8E8', fs: 24, stroke: '#F4D69A' },
    57: { label: '海', fill: '#FF7A12', ink: '#14251E', fs: 24, stroke: '#FFE8B5' },
    58: { label: 'Young', fill: '#C8102E', ink: '#FFF8E8', fs: 10.5, stroke: '#F4D69A' },
    44: { label: '光', fill: '#F4D69A', ink: '#3A1705', fs: 24, stroke: '#FFF3D0' }
  };
  const flagEls = {};
  Object.keys(FLAG_INFO).forEach(id => {
    const info = FLAG_INFO[id];
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'flag');
    g.innerHTML = '<line x1="8" y1="-13" x2="8" y2="-113" stroke="#F4D69A" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M 11 -113 L 57 -110 Q 61 -109 58 -104 L 58 -85 Q 61 -80 57 -83 L 11 -83 Z" fill="' + info.fill + '" stroke="' + info.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<text x="33" y="-91" text-anchor="middle" font-family="Noto Serif SC" font-weight="900" font-size="' + info.fs + '" fill="' + info.ink + '">' + info.label + '</text>' +
      '<circle cx="8" cy="-115" r="3.4" fill="#F4D69A"/>';
    propsLayer.appendChild(g);
    flagEls[id] = g;
  });

  // ---------- mountain drums + ripples ----------
  const drumEls = [], drumRings = [];
  for (let k = 0; k < 6; k++) {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = '<ellipse cx="0" cy="12" rx="22" ry="6" fill="#000" opacity=".28"/>' +
      '<path d="M -18 -2 L -15 14 Q 0 22 15 14 L 18 -2 Z" fill="#7A3513" stroke="#E8CD98" stroke-width="1.8"/>' +
      '<ellipse cx="0" cy="-4" rx="18.5" ry="11.5" fill="#F4D69A" stroke="#FFF3D0" stroke-width="2"/>' +
      '<ellipse cx="0" cy="-4" rx="11" ry="6.4" fill="#FFF2D6" opacity=".6"/>' +
      '<circle cx="0" cy="-4" r="2.4" fill="#B88943"/>';
    propsLayer.appendChild(g); drumEls.push(g);
    const ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', '#FFE2A8'); ring.setAttribute('stroke-width', '2');
    fxFront.appendChild(ring); drumRings.push(ring);
  }

  // ---------- sea props & ribbons ----------
  const seaDrum = document.createElementNS(NS, 'g');
  seaDrum.innerHTML = '<ellipse cx="0" cy="10" rx="46" ry="12" fill="#000" opacity=".33"/>' +
    '<path d="M -35 -11 L -31 8 Q 0 24 31 8 L 35 -11 Z" fill="#8B3A12" stroke="#F4D69A" stroke-width="2.5"/>' +
    '<ellipse cx="0" cy="-10" rx="36" ry="18" fill="#F4D69A" stroke="#FFF2D6" stroke-width="2.4"/>' +
    '<ellipse cx="0" cy="-10" rx="24" ry="11" fill="#FFE3AD" opacity=".7"/>' +
    '<path d="M 0 -13 l 0 6 M -2 -10 h 4" stroke="#8B3A12" stroke-width="2" stroke-linecap="round"/>';
  propsLayer.appendChild(seaDrum);
  const seaGong = document.createElementNS(NS, 'g');
  seaGong.innerHTML = '<ellipse cx="0" cy="10" rx="32" ry="9" fill="#000" opacity=".3"/>' +
    '<path d="M -26 4 L 26 4 L 22 -4 L -22 -4 Z" fill="#6A2A10"/>' +
    '<circle cx="0" cy="-48" r="36" fill="#E8CD98" stroke="#FFF2D6" stroke-width="2.5"/>' +
    '<circle cx="0" cy="-48" r="27" fill="#C68D3E" opacity=".65"/>' +
    '<circle cx="0" cy="-48" r="9" fill="#F4D69A"/><path d="M -8 -4 L -4 -41 M 8 -4 L 4 -41" stroke="#8B3A12" stroke-width="3"/>';
  propsLayer.appendChild(seaGong);
  const ribbonEls = [];
  for (let k = 0; k < 5; k++) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', k % 2 ? '#FFE5B5' : '#FFD18D');
    p.setAttribute('stroke-width', String(11 - k * 1.35)); p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('opacity', String(0.26 - k * 0.025));
    fxBack.appendChild(p); ribbonEls.push(p);
  }
  function ribbonD(k, t) {
    const baseY = 742 + k * 18, amp = 30 + k * 3, ph = k * 0.9;
    let d = '';
    for (let x = 390; x <= 1210; x += 40) {
      const y = baseY + Math.sin(x * 0.012 + t * 1.75 + ph) * amp + Math.sin(x * 0.006 - t * 1.1 + ph * .7) * amp * 0.38;
      d += (x === 390 ? 'M' : 'L') + x.toFixed(0) + ' ' + y.toFixed(1) + ' ';
    }
    return d;
  }

  // ---------- lions ----------
  const lionEls = [];
  for (let k = 0; k < 2; k++) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'lion');
    g.innerHTML = '<ellipse cx="0" cy="12" rx="50" ry="12" fill="#000" opacity=".3"/>' +
      '<circle cx="0" cy="-72" r="64" fill="url(#lionHalo)" opacity=".8"/>' +
      '<path d="M -37 -6 C -60 -37 -44 -66 -12 -62 L 24 -58 C 49 -52 58 -27 43 -5 C 28 12 7 10 -7 6 Z" fill="#F4D69A" stroke="#8E0B22" stroke-width="2.5"/>' +
      '<path d="M -40 -18 C -60 -30 -60 -49 -44 -56 M -34 -9 C -52 -17 -48 -35 -33 -42" fill="none" stroke="#FFE7B4" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<use href="#lionFace" transform="translate(0 -76) scale(0.31)"/>';
    propsLayer.appendChild(g); lionEls.push(g);
  }

  // ---------- relay marks & beams ----------
  const relayBeams = $('#relayBeams');
  const beamEls = [];
  for (let k = 0; k < 10; k++) {
    const x = 440 + k * 80;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M ' + (x - 25) + ' 120 L ' + (x + 25) + ' 120 L ' + (x + 17) + ' 760 L ' + (x - 17) + ' 760 Z');
    p.setAttribute('fill', 'url(#relayBeam)');
    p.setAttribute('opacity', '0.38');
    relayBeams.appendChild(p); beamEls.push(p);
  }
  const relayMarks = document.createElementNS(NS, 'g'); relayMarks.setAttribute('id', 'relayMarks');
  propsLayer.appendChild(relayMarks);
  const markEls = [];
  for (let k = 0; k < 10; k++) {
    const x = 440 + k * 80;
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', 'translate(' + x + ' 0)');
    g.innerHTML = '<ellipse class="rm-glow" cx="0" cy="807" rx="34" ry="9" fill="#F4D69A" opacity=".12"/>' +
      '<circle class="rm-ring" cx="0" cy="838" r="15" fill="#0A231C" stroke="#E8CD98" stroke-width="1.5"/>' +
      '<text class="rm-text" x="0" y="844" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="18" fill="#E8CD98">' + pad2(k + 1) + '</text>';
    relayMarks.appendChild(g); markEls.push(g);
  }

  // ---------- UI / player ----------
  const stage = $('#stage'), world = $('#world'), stageShell = $('#stageShell'), stageFrame = $('#stageFrame');
  const bgEls = ACTS.map(a => document.getElementById('bg-' + a.id));
  const playBtn = $('#playBtn'), restartBtn = $('#restartBtn'), bigPlay = $('#bigPlay'), bigPlayText = $('#bigPlayText');
  const clockEl = $('#clock'), hudClock = $('#hudClock'), hudAct = $('#hudAct');
  const timeline = $('#timeline'), tlTrack = $('#tlTrack'), tlHead = $('#tlHead');
  const capNo = $('#capNo'), capName = $('#capName'), capSlot = $('#capSlot'), capCam = $('#capCam');
  const capSpeaker = $('#capSpeaker'), capKind = $('#capKind'), capLine = $('#capLine'), capCue = $('#capCue');
  const fsBtn = $('#fsBtn'), fsSp = $('#fsSp'), fsTxt = $('#fsTxt');
  const capPanel = $('#captionPanel');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // build timeline
  const segEls = [];
  ACTS.forEach((a, i) => {
    const d = document.createElement('div');
    d.className = 'tl-seg'; d.dataset.i = String(i);
    d.style.flex = '0 0 ' + ((a.end - a.start) / DURATION * 100) + '%';
    d.style.setProperty('--c', a.color);
    d.innerHTML = '<span class="tl-bar"></span><span class="tl-lab"><b>' + a.no + '</b><span class="tl-name">' + a.short + '</span></span>';
    tlTrack.appendChild(d); segEls.push(d);
  });

  let current = 0, playing = false, ended = false, speed = 1, lastTs = 0, started = false;
  let lastCap = -1, lastAct = -1;
  let rafId = 0;

  function actAt(t) {
    let idx = 0;
    for (let i = 0; i < ACTS.length; i++) if (t >= ACTS[i].start) idx = i;
    return idx;
  }
  function capAt(t) {
    for (let i = 0; i < CAPTIONS.length; i++) if (t >= CAPTIONS[i].t0 && t < CAPTIONS[i].t1) return i;
    return CAPTIONS.length - 1;
  }
  function spClass(sp) {
    if (sp === '全员' || sp === '全') return 'sp-all';
    if (sp === '领') return 'sp-lead';
    if (sp === 'LEADER') return 'sp-leader';
    if (sp === '舞台') return 'sp-stage';
    return 'sp-num';
  }

  function updateCaption(t) {
    const ci = capAt(t);
    const actIdx = actAt(t);
    const act = ACTS[actIdx];
    if (ci !== lastCap) {
      lastCap = ci;
      const c = CAPTIONS[ci];
      capSpeaker.textContent = c.sp;
      capSpeaker.className = 'cap-speaker ' + spClass(c.sp);
      capKind.textContent = c.kind;
      capLine.textContent = c.text;
      capCue.textContent = c.cue;
      fsSp.textContent = c.sp;
      fsTxt.textContent = c.text;
      capPanel.dataset.kind = spClass(c.sp);
    }
    if (actIdx !== lastAct) {
      lastAct = actIdx;
      capNo.textContent = act.no;
      capName.textContent = act.name;
      capSlot.textContent = act.slot;
      capCam.textContent = act.cam;
      hudAct.textContent = act.no + '  ' + act.short;
      segEls.forEach((el, i) => { el.classList.toggle('active', i === actIdx); el.classList.toggle('done', i < actIdx); });
    }
  }
  function updateClock(t) {
    const s = fmt(t);
    if (clockEl.textContent !== s) clockEl.textContent = s;
    if (hudClock.textContent !== s) hudClock.textContent = s;
    const pct = clamp(t / DURATION, 0, 1) * 100;
    tlHead.style.left = pct + '%';
    timeline.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeline.setAttribute('aria-valuetext', s + ' / 01:40');
  }
  function syncPlayUI() {
    playBtn.textContent = playing ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', playing ? '暂停' : (ended ? '重播' : '播放'));
    const showStart = !started || ended;
    bigPlay.classList.toggle('is-hidden', !showStart);
    stageShell.classList.toggle('is-playing', playing);
    stageShell.classList.toggle('is-ended', ended);
    bigPlayText.textContent = ended ? '重播一镜到底' : '播放一镜到底';
  }
  function render(t) {
    current = clamp(t, 0, DURATION);
    const w = weightsAt(current);
    // camera
    const cam = cameraAt(current, w);
    world.setAttribute('transform', 'translate(800 450) scale(' + cam.z.toFixed(4) + ') translate(' + (-cam.x).toFixed(2) + ' ' + (-cam.y).toFixed(2) + ')');
    // backgrounds
    for (let i = 0; i < 7; i++) bgEls[i].style.opacity = w[i].toFixed(3);
    // actors
    const pos = positionsAt(current, w);
    const speaker = speakerAt(current);
    for (let i = 0; i < 60; i++) {
      const focus = focusAt(i, w, current);
      let sc = 0.84 + 0.16 * focus;
      if (i === 59) sc *= 1.12;
      else if (TEAM_LEADS.has(i)) sc *= 1.06;
      if (current >= OATH_START && current < 69.2 && i >= 45 && i < 55) sc *= 1.03;
      if (speaker >= 0 && i === 45 + speaker) sc *= 1.055;
      if (w[6] > 0) sc *= 1 + 0.02 * Math.sin(current * 3.2 + i * 0.48) * w[6];
      const p = pos[i];
      actorEls[i].setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ') scale(' + sc.toFixed(3) + ')');
      actorEls[i].style.opacity = focus.toFixed(3);
    }
    // flags: opening + finale
    const flagA = clamp(w[0] + w[6], 0, 1);
    for (const id of [44, 55, 56, 57, 58]) {
      const g = flagEls[id], p = pos[Number(id)];
      g.style.opacity = flagA.toFixed(3);
      g.style.display = flagA < 0.005 ? 'none' : '';
      const sway = Math.sin(current * 2.0 + Number(id) * 0.57) * 4.2 + (id === 44 ? 3 : 0);
      g.setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ') rotate(' + sway.toFixed(2) + ' 8 -20)');
    }
    // mountain drums
    const wM = w[1];
    for (let k = 0; k < 6; k++) {
      const id = 1 + k, p = pos[id];
      const beat = 0.5 + 0.5 * Math.cos((current * 2 * Math.PI) / 0.68 + k * 0.35);
      const pulse = Math.pow(beat, 5);
      drumEls[k].style.opacity = wM.toFixed(3);
      drumEls[k].style.display = wM < 0.005 ? 'none' : '';
      drumEls[k].setAttribute('transform', 'translate(' + p.x.toFixed(2) + ' ' + (p.y - 3).toFixed(2) + ') scale(' + (0.96 + 0.09 * pulse).toFixed(3) + ')');
      const phase = ((current * 1.45 + k * 0.11) % 1 + 1) % 1;
      const ring = drumRings[k];
      ring.setAttribute('cx', p.x.toFixed(1)); ring.setAttribute('cy', (p.y - 5).toFixed(1));
      ring.setAttribute('r', (18 + phase * 42).toFixed(1));
      ring.setAttribute('opacity', ((1 - phase) * 0.55 * wM).toFixed(3));
    }
    // sea props
    const wS = w[2];
    const seaBeat = 0.5 + 0.5 * Math.cos((current * 2 * Math.PI) / 0.92);
    seaDrum.style.opacity = wS.toFixed(3); seaDrum.style.display = wS < 0.005 ? 'none' : '';
    seaDrum.setAttribute('transform', 'translate(430 ' + (786 - 1.5 * Math.sin(current * 3.3)).toFixed(2) + ') scale(' + (1 + 0.035 * seaBeat).toFixed(3) + ')');
    seaGong.style.opacity = wS.toFixed(3); seaGong.style.display = wS < 0.005 ? 'none' : '';
    seaGong.setAttribute('transform', 'translate(1170 ' + (786 + 1.2 * Math.sin(current * 3.3 + 1.2)).toFixed(2) + ') scale(' + (1 + 0.025 * seaBeat).toFixed(3) + ')');
    for (let k = 0; k < 5; k++) {
      ribbonEls[k].style.opacity = (wS * (0.28 - k * 0.03)).toFixed(3);
      ribbonEls[k].style.display = wS < 0.005 ? 'none' : '';
      if (wS > 0.005) ribbonEls[k].setAttribute('d', ribbonD(k, current));
    }
    // lions
    const wY = w[3];
    for (let k = 0; k < 2; k++) {
      const g = lionEls[k], lp = lionPose(k, current);
      g.style.opacity = wY.toFixed(3); g.style.display = wY < 0.005 ? 'none' : '';
      g.setAttribute('transform', 'translate(' + lp.x.toFixed(2) + ' ' + lp.y.toFixed(2) + ') rotate(' + lp.rot.toFixed(2) + ') scale(' + lp.s.toFixed(3) + ')');
    }
    // relay marks + beams
    const wR = w[4];
    relayMarks.style.opacity = wR.toFixed(3); relayMarks.style.display = wR < 0.005 ? 'none' : '';
    for (let k = 0; k < 10; k++) {
      const active = (t) => (current >= RELAY_START + k * RELAY_STEP - 0.05 && current < RELAY_START + (k + 1) * RELAY_STEP - 0.05) || (current >= OATH_START && current < 69.05);
      const on = current >= RELAY_START + k * RELAY_STEP - 0.05 && current < RELAY_START + (k + 1) * RELAY_STEP - 0.05;
      const oath = current >= OATH_START - 0.15 && current < 69.2;
      const ring = markEls[k].querySelector('.rm-ring'), txt = markEls[k].querySelector('.rm-text'), glow = markEls[k].querySelector('.rm-glow');
      const hi = on || oath;
      ring.setAttribute('fill', hi ? '#F4D69A' : '#0A231C');
      txt.setAttribute('fill', hi ? '#0B251E' : '#E8CD98');
      glow.setAttribute('opacity', hi ? '.4' : '.12');
      beamEls[k].setAttribute('opacity', String(hi ? .9 : .34));
    }
    updateCaption(current);
    updateClock(current);
  }

  function tick(now) {
    if (!playing) return;
    const dt = Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    render(current + dt * speed);
    if (current >= DURATION - 0.001) {
      current = DURATION; ended = true; playing = false; render(DURATION); syncPlayUI(); return;
    }
    rafId = requestAnimationFrame(tick);
  }
  function play() {
    if (playing) return;
    if (ended || current >= DURATION - 0.01) { current = 0; ended = false; lastCap = -1; lastAct = -1; render(0); }
    started = true; playing = true; lastTs = performance.now();
    syncPlayUI(); cancelAnimationFrame(rafId); rafId = requestAnimationFrame(tick);
  }
  function pause() {
    if (!playing) return;
    playing = false; cancelAnimationFrame(rafId); syncPlayUI();
  }
  function toggle() { if (playing) pause(); else play(); }
  function seek(t, fromDrag) {
    started = true;
    current = clamp(t, 0, DURATION);
    ended = current >= DURATION - 0.001;
    if (ended) { playing = false; cancelAnimationFrame(rafId); }
    render(current); syncPlayUI();
  }
  function restart() { pause(); current = 0; ended = false; lastCap = -1; lastAct = -1; render(0); play(); }

  // controls
  playBtn.addEventListener('click', toggle);
  restartBtn.addEventListener('click', restart);
  bigPlay.addEventListener('click', (e) => { e.stopPropagation(); if (ended) { current = 0; ended = false; lastCap = -1; lastAct = -1; render(0); } play(); });
  stageFrame.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button')) return; toggle(); });
  $$('.sp-btn').forEach(btn => btn.addEventListener('click', () => {
    speed = parseFloat(btn.dataset.speed) || 1;
    $$('.sp-btn').forEach(b => { const on = b === btn; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    lastTs = performance.now();
  }));

  // timeline scrub
  let dragging = false, resumeAfter = false;
  function timeFromPointer(e) {
    const r = timeline.getBoundingClientRect();
    return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * DURATION;
  }
  timeline.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true; resumeAfter = playing;
    if (playing) pause();
    try { timeline.setPointerCapture(e.pointerId); } catch (_) {}
    seek(timeFromPointer(e), true);
    e.preventDefault();
  });
  timeline.addEventListener('pointermove', (e) => { if (dragging) seek(timeFromPointer(e), true); });
  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try { timeline.releasePointerCapture(e.pointerId); } catch (_) {}
    if (resumeAfter && current < DURATION) play();
    resumeAfter = false;
  };
  timeline.addEventListener('pointerup', endDrag);
  timeline.addEventListener('pointercancel', endDrag);
  timeline.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); seek(current - 2); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); seek(current + 2); }
    else if (e.key === 'Home') { e.preventDefault(); e.stopPropagation(); seek(0); }
    else if (e.key === 'End') { e.preventDefault(); e.stopPropagation(); seek(DURATION); }
  });

  // keyboard
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    const inField = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (inField) return;
    if (e.key === ' ' || e.code === 'Space') {
      if (t && t.closest && t.closest('button,a')) return;
      e.preventDefault(); toggle();
    } else if (e.key === 'ArrowLeft') { if (e.target.closest && e.target.closest('#timeline')) return; e.preventDefault(); seek(current - 2); }
    else if (e.key === 'ArrowRight') { if (e.target.closest && e.target.closest('#timeline')) return; e.preventDefault(); seek(current + 2); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); restart(); }
    else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFullscreen(); }
  });

  // fullscreen
  function toggleFullscreen() {
    const el = stageShell;
    if (document.fullscreenElement === el) { if (document.exitFullscreen) document.exitFullscreen(); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) return;
    try { const p = req.call(el); if (p && p.catch) p.catch(() => {}); } catch (_) {}
  }
  if (!(stageShell.requestFullscreen || stageShell.webkitRequestFullscreen)) fsBtn.style.display = 'none';
  fsBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    const on = document.fullscreenElement === stageShell;
    const lab = fsBtn.querySelector('.fs-label'), ico = fsBtn.querySelector('.fs-ico');
    if (lab) lab.textContent = on ? '退出' : '全屏';
    if (ico) ico.textContent = on ? '⤡' : '⤢';
    fsBtn.setAttribute('aria-label', on ? '退出全屏' : '全屏观看');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });

  // autoplay once when stage becomes visible
  let autoArmed = !reduceMotion;
  let io = null;
  if (autoArmed && 'IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting && autoArmed && !started) {
          autoArmed = false; setTimeout(() => { if (!started) play(); }, 350);
          if (io) io.disconnect();
        }
      }
    }, { threshold: 0.42 });
    io.observe(stageShell);
  } else if (autoArmed) {
    setTimeout(() => { if (!started) play(); }, 900);
  }

  // initial paint
  render(0); syncPlayUI();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!playing) render(current); });
  window.__anim = { play, pause, toggle, seek: (t) => { pause(); seek(t); }, restart, duration: DURATION, getState: () => ({ current, playing, ended, speed }) };
})();
