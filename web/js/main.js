import { WorldMap } from './map.js';
import { SiteCache, drawDots, drawRoutes, drawLabels, hitTest, activeBounds, drawEden, drawKin, drawFlood, drawLandmarks, drawCities } from './render.js';
import { Timeline, trackToAm, amToTrack } from './timeline.js';
import { renderPanel } from './panel.js';
import { simulate, formatPop, formatDotValue } from './model.js';
import { BRANCHES, TIERS, FLOOD_PEAK_PRESETS, AM_NOW, PEOPLE, formatYear } from './data.js';
import { WORLD } from './projection.js';
import { driftFactor } from './plates.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const FOLLOW_MAX_ZOOM = 2.6;

const state = {
  am: 1,
  playing: false,
  speed: 1,
  visible: new Set(['faithful', 'japheth', 'ham', 'shem', 'adam', 'cain']),
  routes: true,
  follow: true,
  drift: true,
  borders: false,
  provinces: false,
  continents: false,
  cities: true,
  floodPeak: 1e8,
  selected: null,
};

let map, sites, timeline, sim, labels = [];
let dirty = true, lastFrame = 0, viewTarget = null, floodActive = false, cityHits = [];
const canvas = $('map');
const ctx = canvas.getContext('2d');

// 矮视口（手机横屏、桌面小窗）与窄视口一样按「紧凑」处理：少画点、少打标、收起图例。
const COMPACT_MQ = window.matchMedia('(max-width: 760px), (max-height: 560px)');
function isCompact() { return COMPACT_MQ.matches; }
function dotBudget() { return isCompact() ? 3600 : 9000; }

// 变速播放：1× 基准 = 10 年/秒，0.1× = 1 年/秒，0.01× ≈ 36 天/秒。
// eraRate 按时代微调节奏：亚当期、洪水那一刻、耶稣生平放慢；列国扩散、中世纪加速。
// 直接按「年」推进（浮点累积），不再走轨道单位——轨道分段拉伸会让每年推进量忽大忽小，
// 且取整后每帧不足半年就永远卡在原地。
function eraRate(am) {
  if (am < 130)   return 0.38;  // 亚当受造 → 慢慢看
  if (am < 1056)  return 0.55;  // 洪水前长世代
  if (am < 1656)  return 0.78;  // 临近洪水
  if (am < 1660)  return 0.32;  // 洪水那一刻：极慢
  if (am < 1757)  return 0.55;  // 洪水后到巴别
  if (am < 1948)  return 0.70;  // 列国分散
  if (am < 2448)  return 0.85;  // 列祖时代
  if (am < 3040)  return 1.10;  // 王国
  if (am < 3225)  return 0.90;  // 被掳
  if (am < 3761)  return 1.15;  // 第二圣殿
  if (am < 3794)  return 0.55;  // 耶稣生平 → 五旬节：慢
  if (am < 4094)  return 0.95;  // 早期教会
  if (am < 4761)  return 1.30;  // 中世纪
  if (am < 5287)  return 1.20;  // 宗教改革前
  if (am < 5561)  return 1.10;  // 近代宣教
  return 0.80;                  // 近现代 → 慢
}

// ── 尺寸 ────────────────────────────────────────────────────────
function resize() {
  const stage = $('stage');
  const w = stage.clientWidth, h = stage.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const first = !map._sized;
  const oldZoom = map.view.scale / (map.minScale || 1);
  const [cx, cy] = map.toWorld(map.w / 2, map.h / 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  map.resize(w, h, dpr);
  if (!first) {
    if (state.follow && sim) {
      viewTarget = computeFollowTarget();
      if (viewTarget) Object.assign(map.view, viewTarget);
    } else {
      const s = clamp(map.minScale * oldZoom, map.minScale * 0.85, map.maxScale);
      map.view.scale = s;
      map.view.ox = w / 2 - cx * s;
      map.view.oy = h / 2 - cy * s;
      map._clampPan();
    }
  }
  map._sized = true;
  const tr = $('tl-track');
  timeline.resize(tr.clientWidth, tr.clientHeight, dpr);
  // 设置 canvas.width 会清空位图；同步重绘，避免resize/转屏时闪一帧空白。
  if (sim) { render(); dirty = false; } else dirty = true;
}

// ── 自动跟随视野 ────────────────────────────────────────────────
function computeFollowTarget() {
  const drift = state.drift ? driftFactor(state.am) : 0;
  const b = activeBounds(sim, drift);
  if (!b) return null;
  const worldW = WORLD.maxX - WORLD.minX;
  const worldH = WORLD.maxY - WORLD.minY;
  // 活跃群体已铺满大半个世界时，直接回到居中的整幅椭圆，避免投影中点偏移裁掉美洲。
  if (b.maxX - b.minX > worldW * 0.7) {
    const scale = Math.min(map.w / worldW, map.h / worldH) * 0.94;
    return { scale, ox: map.w / 2, oy: map.h / 2 };
  }
  const pad = 1.16;
  const bw = Math.max(0.06, (b.maxX - b.minX) * pad);
  const bh = Math.max(0.06, (b.maxY - b.minY) * pad);
  const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
  let scale = Math.min(map.w / bw, map.h / bh);
  scale = clamp(scale, map.minScale, map.minScale * FOLLOW_MAX_ZOOM);
  return { scale, ox: map.w / 2 - cx * scale, oy: map.h / 2 - cy * scale };
}

function stepView(dt) {
  if (!state.follow || !viewTarget) return;
  const k = 1 - Math.pow(0.0016, dt / 1000); // 帧率无关的指数逼近
  const v = map.view;
  v.scale += (viewTarget.scale - v.scale) * k;
  v.ox += (viewTarget.ox - v.ox) * k;
  v.oy += (viewTarget.oy - v.oy) * k;
  if (Math.abs(viewTarget.scale - v.scale) < 0.01 &&
      Math.abs(viewTarget.ox - v.ox) < 0.1 &&
      Math.abs(viewTarget.oy - v.oy) < 0.1) {
    v.scale = viewTarget.scale; v.ox = viewTarget.ox; v.oy = viewTarget.oy;
  } else dirty = true;
}

function disableFollow() {
  if (!state.follow) return;
  state.follow = false;
  viewTarget = null;
  $('opt-follow').checked = false;
}

// ── 主渲染 ──────────────────────────────────────────────────────
function recompute() {
  sim = simulate(state.am, { floodPeak: state.floodPeak, dotBudget: dotBudget() });
  if (state.follow) viewTarget = computeFollowTarget();
  updateReadout();
  updateLegendCounts();
  if (state.selected) {
    const g = sim.groups.find((x) => x.id === state.selected);
    if (g) renderPanel($('panel-body'), g, sim);
    else closePanel();
  }
  dirty = true;
}

function render() {
  const drift = state.drift ? driftFactor(state.am) : 0;
  map.drawBase(ctx, drift, state);
  const dpr = map.dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawEden(ctx, map, drift);
  drawRoutes(ctx, sim, map, { routes: state.routes, visible: state.visible, drift });
  drawDots(ctx, sim, map, sites, { visible: state.visible, glow: true, drift });
  drawLandmarks(ctx, map, state.am, drift, state.visible);
  labels = drawLabels(ctx, sim, map, {
    visible: state.visible,
    maxLabels: isCompact() ? 44 : 130,
    drift,
  });
  if (state.selected) drawSelection(ctx, drift);
  if (state.selected) drawKin(ctx, sim, map, state.selected, drift);
  cityHits = state.cities ? drawCities(ctx, map, state.am, drift, labels) : [];
  floodActive = drawFlood(ctx, map, state.am);
}

function pickCity(px, py) {
  let best = null, bestD = Infinity;
  for (const h of cityHits) {
    const d = Math.hypot(px - h.x, py - h.y);
    if (d <= h.r + 4 && d < bestD) { bestD = d; best = h; }
  }
  return best ? best.c : null;
}

function drawSelection(ctx, drift = 0) {
  const g = sim.groups.find((x) => x.id === state.selected);
  if (!g) return;
  const p = map.lonLatToScreen(g.loc[0], g.loc[1], g.paleoFixed ? 0 : drift);
  const r = g.kind === 'person' ? 13 : clamp((g.spread || 1) * map.view.scale * 0.013, 13, 150);
  ctx.beginPath();
  ctx.arc(p[0], p[1], r + 5, 0, 6.283185307);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,233,168,0.9)';
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function frame(now) {
  const dt = lastFrame ? Math.min(64, now - lastFrame) : 16;
  lastFrame = now;

  if (state.playing) {
    const next = state.am + (dt / 1000) * 10 * state.speed * eraRate(state.am);
    if (next >= AM_NOW) { setPlaying(false); setAm(AM_NOW); }
    else setAm(next, true);
  }
  stepView(dt);

  // 迁移弧线流动与洪水波浪动画需要持续重绘
  const routesAnimating = state.routes && sim &&
    (sim.groups.some((g) => g.migrating) || (sim.activeMigrations || 0) > 0);
  if (dirty || routesAnimating || floodActive) { render(); dirty = false; }
  requestAnimationFrame(frame);
}

// ── 读数与图例 ──────────────────────────────────────────────────
function updateReadout() {
  const am = Math.round(state.am);
  $('ro-am').textContent = `AM ${am}`;
  $('ro-year').textContent = formatYear(am);
  $('ro-era').textContent = sim.era.name;
  $('ro-pop').textContent = formatPop(sim.total);
  $('ro-faith').textContent = formatPop(sim.faithTotal);
  $('ro-dot').textContent = formatDotValue(sim.dotValue);
  $('year-display').textContent = `AM ${am}`;
}

function buildLegend() {
  const host = $('legend-items');
  host.textContent = '';
  const order = ['faithful', 'japheth', 'ham', 'shem', 'adam', 'cain'];
  for (const key of order) {
    const b = BRANCHES[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'legend-item';
    btn.dataset.branch = key;
    btn.setAttribute('aria-pressed', 'true');

    const sw = document.createElement('span');
    sw.className = 'swatch' + (key === 'faithful' ? ' red' : '');
    sw.style.background = b.color;

    const txt = document.createElement('span');
    txt.className = 'li-text';
    txt.appendChild(document.createTextNode(''));
    const nm = document.createElement('span');
    nm.className = 'li-name';
    nm.textContent = b.name;
    const sub = document.createElement('span');
    sub.className = 'li-sub';
    sub.textContent = b.sub;
    txt.append(nm, sub);

    const cnt = document.createElement('span');
    cnt.className = 'li-count';
    cnt.textContent = '0';

    btn.append(sw, txt, cnt);
    btn.addEventListener('click', () => {
      if (state.visible.has(key)) state.visible.delete(key);
      else state.visible.add(key);
      btn.classList.toggle('off', !state.visible.has(key));
      btn.setAttribute('aria-pressed', String(state.visible.has(key)));
      dirty = true;
    });
    host.appendChild(btn);
  }

  const tk = $('tier-key');
  tk.textContent = '';
  for (const key of ['scripture', 'tradition', 'history', 'model']) {
    const t = TIERS[key];
    const r = document.createElement('div');
    r.className = 'tier-row';
    const m = document.createElement('b');
    m.textContent = t.mark;
    m.style.color = t.color;
    r.append(m, document.createTextNode(t.label));
    r.title = t.note;
    tk.appendChild(r);
  }
  const sz = document.createElement('div');
  sz.className = 'tier-row';
  sz.title = '大小点共存：人少处极细，随人数增多逐渐长大，最大不超过标准点径。';
  const szm = document.createElement('b');
  szm.textContent = '◦→●';
  szm.style.color = '#C9A227';
  sz.append(szm, document.createTextNode('点径 = 群体量级'));
  tk.appendChild(sz);

  const sel = $('flood-peak');
  sel.textContent = '';
  for (const p of FLOOD_PEAK_PRESETS) {
    const o = document.createElement('option');
    o.value = String(p.value);
    o.textContent = p.label;
    if (p.value === state.floodPeak) o.selected = true;
    sel.appendChild(o);
  }
  sel.addEventListener('change', () => {
    state.floodPeak = Number(sel.value);
    timeline.draw();
    recompute();
  });
}

function updateLegendCounts() {
  const pop = {};
  for (const key of Object.keys(BRANCHES)) pop[key] = 0;
  for (const g of sim.groups) {
    if (g.kind === 'person') {
      pop[g.faithful ? 'faithful' : g.branch] += 1;
    } else {
      const fp = (g.pop || 0) * (g.faithShare || 0);
      pop[g.branch] += (g.pop || 0) - fp;
      pop.faithful += fp;
    }
  }
  const preFlood = state.am < 1656;
  for (const btn of $('legend-items').children) {
    const key = btn.dataset.branch;
    const b = BRANCHES[key];
    btn.querySelector('.li-count').textContent = formatPop(pop[key]);
    const irrelevant = (b.preFloodOnly && !preFlood) ||
      (!b.preFloodOnly && key !== 'faithful' && preFlood && state.am < 1656);
    btn.classList.toggle('dim', irrelevant);
    btn.title = irrelevant
      ? (b.preFloodOnly ? '洪水后这一系已不存在' : '洪水之后才从挪亚三子分出')
      : `约 ${formatPop(pop[key])} 人`;
  }
}

// ── 时间控制 ────────────────────────────────────────────────────
function setAm(am, fromPlay = false) {
  state.am = clamp(am, 1, AM_NOW);
  $('scrub').value = String(Math.round(amToTrack(state.am) * 10000));
  timeline.setT(amToTrack(state.am));
  recompute();
  if (!fromPlay) { /* 手动拖动时保留用户选择是否跟随 */ }
}

function setPlaying(on) {
  state.playing = on;
  const b = $('btn-play');
  b.textContent = on ? '❚❚' : '▶';
  b.classList.toggle('playing', on);
  b.setAttribute('aria-label', on ? '暂停' : '播放');
  if (on && state.am >= AM_NOW - 0.5) setAm(1);
  if (on) { state.follow = true; $('opt-follow').checked = true; viewTarget = computeFollowTarget(); }
}

function jumpTo(am, ev) {
  setPlaying(false);
  setAm(am);
  if (ev) flashEvent(ev);
}

function flashEvent(ev) {
  const hint = $('hint');
  hint.textContent = `${ev.name} · AM ${ev.am} · ${formatYear(ev.am)} — ${ev.note}`;
  hint.classList.remove('fade');
  hint.style.maxWidth = 'min(92vw, 720px)';
  hint.style.whiteSpace = 'normal';
  hint.style.textAlign = 'center';
  hint.style.lineHeight = '1.5';
  clearTimeout(flashEvent._t);
  flashEvent._t = setTimeout(() => hint.classList.add('fade'), 6500);
}

// ── 面板 ────────────────────────────────────────────────────────
function openPanel(g) {
  state.selected = g.id;
  renderPanel($('panel-body'), g, sim);
  $('panel').hidden = false;
  dirty = true;
}
function closePanel() {
  state.selected = null;
  $('panel').hidden = true;
  dirty = true;
}

// ── 首屏使用说明 ────────────────────────────────────────────────
const HELP_KEY = 'genesis.help.seen';
function helpSeen() { try { return localStorage.getItem(HELP_KEY) === '1'; } catch (e) { return true; } }
function openHelp() {
  try { $('help-always').checked = localStorage.getItem(HELP_KEY) !== '1'; } catch (e) { $('help-always').checked = true; }
  $('help').hidden = false;
}
function closeHelp() {
  try { localStorage.setItem(HELP_KEY, $('help-always').checked ? '0' : '1'); } catch (e) { /* 隐私模式下静默 */ }
  $('help').hidden = true;
}

// ── 手势：拖动平移 / 滚轮缩放 / 双指捏合 / 点击选中 ─────────────
const pointers = new Map();
let dragStart = null, pinchStart = null, moved = 0;

function localPos(e) {
  const r = canvas.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  const p = localPos(e);
  pointers.set(e.pointerId, p);
  if (pointers.size === 1) {
    dragStart = { x: p[0], y: p[1], ox: map.view.ox, oy: map.view.oy, time: performance.now() };
    moved = 0;
    canvas.classList.add('dragging');
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchStart = {
      dist: Math.hypot(a[0] - b[0], a[1] - b[1]),
      mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      scale: map.view.scale,
    };
    dragStart = null;
  }
  $('hint').classList.add('fade');
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) {
    const p = localPos(e);
    const g = sim && (pickCity(p[0], p[1]) || hitTest(p[0], p[1], sim, map, labels, state.drift ? driftFactor(state.am) : 0));
    canvas.style.cursor = g ? 'pointer' : 'grab';
    return;
  }
  const p = localPos(e);
  pointers.set(e.pointerId, p);

  if (pointers.size === 2 && pinchStart) {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (pinchStart.dist > 0) {
      disableFollow();
      const target = clamp(pinchStart.scale * (dist / pinchStart.dist), map.minScale * 0.85, map.maxScale);
      const [wx, wy] = map.toWorld(pinchStart.mid[0], pinchStart.mid[1]);
      map.view.scale = target;
      map.view.ox = mid[0] - wx * target;
      map.view.oy = mid[1] - wy * target;
      map._clampPan();
      moved += 10;
      dirty = true;
    }
    return;
  }

  if (dragStart) {
    const dx = p[0] - dragStart.x, dy = p[1] - dragStart.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    if (moved > 3) {
      disableFollow();
      map.view.ox = dragStart.ox + dx;
      map.view.oy = dragStart.oy + dy;
      map._clampPan();
      dirty = true;
    }
  }
});

function endPointer(e) {
  const wasDrag = dragStart;
  const p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinchStart = null;
  if (pointers.size === 0) {
    canvas.classList.remove('dragging');
    dragStart = null;
    if (wasDrag && moved < 6 && performance.now() - wasDrag.time < 600 && p) {
      const g = pickCity(p[0], p[1]) || hitTest(p[0], p[1], sim, map, labels, state.drift ? driftFactor(state.am) : 0);
      if (g) openPanel(g); else closePanel();
    }
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  disableFollow();
  const p = localPos(e);
  const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016));
  map.zoomAt(p[0], p[1], factor);
  $('hint').classList.add('fade');
  dirty = true;
}, { passive: false });

canvas.addEventListener('dblclick', (e) => {
  const p = localPos(e);
  disableFollow();
  map.zoomAt(p[0], p[1], 1.9);
  dirty = true;
});

// ── 控件绑定 ────────────────────────────────────────────────────
function bindControls() {
  $('scrub').addEventListener('input', () => {
    setPlaying(false);
    setAm(trackToAm(Number($('scrub').value) / 10000));
  });
  $('btn-play').addEventListener('click', () => setPlaying(!state.playing));
  $('btn-reset').addEventListener('click', () => { setPlaying(false); jumpTo(1); });
  $('speed').addEventListener('change', () => { state.speed = Number($('speed').value); });

  $('zoom-in').addEventListener('click', () => { disableFollow(); map.zoomAt(map.w / 2, map.h / 2, 1.55); dirty = true; });
  $('zoom-out').addEventListener('click', () => { disableFollow(); map.zoomAt(map.w / 2, map.h / 2, 1 / 1.55); dirty = true; });
  $('zoom-fit').addEventListener('click', () => {
    disableFollow(); map.fit(); dirty = true;
  });

  $('year-up').addEventListener('click', () => { setPlaying(false); setAm(Math.round(state.am) + 10); });
  $('year-down').addEventListener('click', () => { setPlaying(false); setAm(Math.round(state.am) - 10); });

  $('opt-routes').addEventListener('change', (e) => { state.routes = e.target.checked; dirty = true; });
  $('opt-follow').addEventListener('change', (e) => {
    state.follow = e.target.checked;
    viewTarget = state.follow ? computeFollowTarget() : null;
    dirty = true;
  });
  $('opt-drift').addEventListener('change', (e) => { state.drift = e.target.checked; dirty = true; });
  $('opt-borders').addEventListener('change', (e) => { state.borders = e.target.checked; dirty = true; });
  $('opt-provinces').addEventListener('change', (e) => { state.provinces = e.target.checked; dirty = true; });
  $('opt-continents').addEventListener('change', (e) => { state.continents = e.target.checked; dirty = true; });
  $('opt-cities').addEventListener('change', (e) => { state.cities = e.target.checked; cityHits = []; dirty = true; });

  $('legend-toggle').addEventListener('click', () => {
    const l = $('legend');
    l.classList.toggle('collapsed');
    $('legend-toggle').setAttribute('aria-expanded', String(!l.classList.contains('collapsed')));
  });

  $('panel-close').addEventListener('click', closePanel);
  window.addEventListener('jump-person', (e) => {
    const p = PEOPLE.find((x) => x.id === e.detail.id);
    if (!p) return;
    setPlaying(false);
    const target = Math.min(p.born + 30, (p.died ?? p.born + 60) - 1);
    setAm(Math.max(p.born, target));
    const g = sim.groups.find((x) => x.id === p.id && x.kind === 'person');
    if (g) openPanel(g);
  });
  $('btn-about').addEventListener('click', () => { $('about').hidden = false; });
  $('btn-help').addEventListener('click', openHelp);
  $('rotate-dismiss').addEventListener('click', () => { document.body.classList.add('rot-kept'); });
  $('about-close').addEventListener('click', () => { $('about').hidden = true; });
  $('about').addEventListener('click', (e) => { if (e.target.id === 'about') $('about').hidden = true; });
  $('help-close').addEventListener('click', closeHelp);
  $('help-ok').addEventListener('click', closeHelp);
  $('help').addEventListener('click', (e) => { if (e.target.id === 'help') closeHelp(); });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === 'Escape') { $('about').hidden = true; closeHelp(); closePanel(); }
    else if (e.key === ' ') { e.preventDefault(); setPlaying(!state.playing); }
    else if (e.key === 'ArrowRight') { setPlaying(false); setAm(state.am + (e.shiftKey ? 100 : 10)); }
    else if (e.key === 'ArrowLeft') { setPlaying(false); setAm(state.am - (e.shiftKey ? 100 : 10)); }
    else if (e.key === 'f' || e.key === 'F') { disableFollow(); map.fit(); dirty = true; }
  });

  if (isCompact()) $('legend').classList.add('collapsed');

  // 全屏：把浏览器标题栏让给地图（手机横屏时这一条最管用）。iOS Safari 不支持则不显示按钮。
  const fsBtn = $('btn-fs');
  if (fsBtn && document.documentElement.requestFullscreen) {
    fsBtn.hidden = false;
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    });
    document.addEventListener('fullscreenchange', () => {
      fsBtn.classList.toggle('on', !!document.fullscreenElement);
      fsBtn.title = document.fullscreenElement ? '退出全屏' : '全屏（隐藏浏览器标题栏）';
      // 部分安卓在进入全屏后仍留一段工具栏高度，延迟再量一次。
      setTimeout(resize, 260);
    });
  }
}

// ── 启动 ────────────────────────────────────────────────────────
async function boot() {
  const res = await fetch('./data/countries.geo.json');
  if (!res.ok) throw new Error(`底图加载失败：HTTP ${res.status}`);
  const geo = await res.json();

  map = new WorldMap(geo);
  // 省界是可选图层：取不到只关掉那个开关，不该拖垮首屏。
  fetch('./data/admin1.geo.json')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((g) => { map.setAdmin1(g); dirty = true; })
    .catch(() => {
      const box = $('opt-provinces');
      box.disabled = true;
      box.parentElement.style.opacity = '0.4';
      box.parentElement.title = '省界数据未能加载';
    });
  sites = new SiteCache(map);
  timeline = new Timeline($('tl-canvas'), $('tl-events'), $('tl-axis'), {
    floodPeak: () => state.floodPeak,
    onJump: jumpTo,
  });

  buildLegend();
  bindControls();
  resize();
  const m = /[#&]am=(\d+)/.exec(location.hash);
  setAm(m ? Number(m[1]) : 1);
  // 首屏直接落到目标视野，不做入场动画，避免第一帧是空白世界地图。
  if (viewTarget) { Object.assign(map.view, viewTarget); }
  render();
  $('loading').classList.add('done');
  setTimeout(() => { $('loading').style.display = 'none'; }, 450);
  requestAnimationFrame(frame);
  if (!helpSeen()) openHelp();

  new ResizeObserver(() => resize()).observe($('stage'));
  window.addEventListener('orientationchange', () => setTimeout(resize, 220));
  window.addEventListener('hashchange', () => {
    const h = /[#&]am=(\d+)/.exec(location.hash);
    if (h && Number(h[1]) !== state.am) jumpTo(Number(h[1]));
  });
}

boot().catch((err) => {
  const l = $('loading');
  l.textContent = '';
  const p = document.createElement('p');
  p.style.cssText = 'color:#FF8A7A;font-family:var(--sans);letter-spacing:0;max-width:80vw;text-align:center;line-height:1.7';
  p.textContent = `古卷展开失败：${err.message}`;
  l.appendChild(p);
  console.error(err);
});