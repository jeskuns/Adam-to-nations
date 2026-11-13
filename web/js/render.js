import { project } from './projection.js';
import { BRANCHES, MIGRA_ROUTES, AM_FLOOD, LANDMARKS } from './data.js';
import { PATHS } from './model.js';
import { plateOfLonLat, PLATE_DELTAS, EDEN } from './plates.js';
import { CITIES } from './cities.js';

const D2R = Math.PI / 180;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const RED = BRANCHES.faithful.color;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function prng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

// 每个群体缓存一组「相对锚点的经纬偏移」，按黄金角螺旋由内向外生长。
// 点少时聚成一小簇，点多时铺满整个 spread 区域——人口增长直接表现为簇的扩张。
// 偏移在群体的最终锚点上做陆域校验，迁移途中整体平移。
export class SiteCache {
  constructor(map) { this.map = map; this.cache = new Map(); this.rnd = new Map(); }

  offsets(g, n) {
    let arr = this.cache.get(g.id);
    if (!arr) { arr = []; this.cache.set(g.id, arr); }
    let rnd = this.rnd.get(g.id);
    if (!rnd) { rnd = prng(hash(g.id)); this.rnd.set(g.id, rnd); }
    const home = g.home || g.loc;
    const spread = Math.max(0.35, g.spread || 1);
    const cosLat = Math.max(0.18, Math.cos(home[1] * D2R));
    // 洪水前群体在超大陆上散布（paleoFixed），用超大陆掩膜校验；其余用现代陆域掩膜。
    const onLand = g.paleoFixed
      ? (lon, lat) => this.map.isSuperLand(lon, lat)
      : (lon, lat) => this.map.isLand(lon, lat);
    while (arr.length < n) {
      const i = arr.length;
      const r = spread * Math.sqrt(1 - Math.exp(-(i + 1) / 180));
      const a = i * GOLDEN + (rnd() - 0.5) * 0.55;
      let dLat = r * Math.sin(a) * (0.72 + rnd() * 0.5);
      let dLon = (r * Math.cos(a) * (0.72 + rnd() * 0.5)) / cosLat;
      let ok = false;
      for (let k = 0; k < 7; k++) {
        if (onLand(home[0] + dLon, home[1] + dLat)) { ok = true; break; }
        dLon *= 0.74; dLat *= 0.74;
      }
      arr.push([dLon, dLat, ok]);
    }
    return arr;
  }

  invalidate() { this.cache.clear(); this.rnd && this.rnd.clear(); }
}

function inView(x, y, w, h, pad) {
  return x > -pad && x < w + pad && y > -pad && y < h + pad;
}

// 点按颜色分桶，每桶一次 fill，避免上万个独立 draw call。
export function drawDots(ctx, sim, map, sites, opts) {
  const { scale, ox, oy } = map.view;
  const w = map.w, h = map.h;
  const zoom = map.zoomLevel;
  const drift = opts.drift || 0;
  const base = Math.max(0.95, Math.min(3.0, 1.05 + 0.42 * Math.log2(Math.max(1, zoom))));
  const visible = opts.visible;
  const buckets = new Map();
  const personDots = [];

  const push = (color, x, y, r) => {
    let b = buckets.get(color);
    if (!b) { b = []; buckets.set(color, b); }
    b.push(x, y, r);
  };

  for (const g of sim.groups) {
    if (g.dots <= 0) continue;
    const gd = g.paleoFixed ? 0 : drift;
    const center = map.lonLatToScreen(g.loc[0], g.loc[1], gd);
    const reach = (g.spread || 1) * scale * 0.02;
    if (!inView(center[0], center[1], w, h, Math.max(60, reach))) continue;

    if (g.kind === 'person') {
      if (!visible.has(g.faithful ? 'faithful' : g.branch)) continue;
      personDots.push({ g, x: center[0], y: center[1] });
      continue;
    }

    const offs = sites.offsets(g, g.dots);
    const branchOn = visible.has(g.branch);
    const redOn = visible.has('faithful');
    if (!branchOn && !redOn) continue;
    const share = g.faithShare || 0;
    // 大小点共存：小群体是极细的点，随人数增多逐渐长大，
    // 最大不超过原来的标准点径（封顶 1.0），大点不会比以前更大。
    const mag = Math.log10(Math.max(1, g.pop || 1));
    const sizeF = Math.max(0.35, Math.min(1, 0.35 + 0.13 * mag));
    const r = Math.max(0.7, base * sizeF);

    for (let i = 0; i < g.dots; i++) {
      const o = offs[i];
      const lon = g.loc[0] + o[0], lat = g.loc[1] + o[1];
      if (lat > 89 || lat < -89) continue;
      const [wx, wy] = project(lon, lat);
      let fx = wx, fy = wy;
      // paleoFixed 群体画在超大陆原始坐标上，不做逐点板块平移（超大陆本身不平移）。
      if (gd > 0.01) {
        const pid = plateOfLonLat(lon, lat);
        const pd = PLATE_DELTAS[pid];
        if (pd) { fx += pd[0] * gd; fy += pd[1] * gd; }
      }
      const x = fx * scale + ox, y = fy * scale + oy;
      if (!inView(x, y, w, h, 4)) continue;
      const isRed = share > 0 && ((Math.imul(i + 1, 2654435761) >>> 8) % 1000) < share * 1000;
      if (isRed ? redOn : branchOn) push(isRed ? RED : g.color, x, y, r);
    }
  }

  for (const [color, pts] of buckets) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], r = pts[i + 2];
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 6.283185307);
    }
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.97;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 红色点加一层光晕，让「应许之线」在密集点阵里仍然可辨（也帮助色觉障碍用户）。
  if (buckets.has(RED) && opts.glow !== false) {
    const pts = buckets.get(RED);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 3) {
      const x = pts[i], y = pts[i + 1], r = pts[i + 2];
      ctx.moveTo(x + r * 1.7, y);
      ctx.arc(x, y, r * 1.7, 0, 6.283185307);
    }
    ctx.fillStyle = 'rgba(242,86,75,0.10)';
    ctx.fill();
  }

  // 重叠的人物点扇形展开：洪水八口、夫妻同点时仍能逐一点名。
  const clusters = [];
  for (const p of personDots) {
    let c = null;
    for (const k of clusters) {
      if (Math.hypot(p.x - k.cx, p.y - k.cy) < 16) { c = k; break; }
    }
    if (!c) { c = { cx: p.x, cy: p.y, members: [] }; clusters.push(c); }
    c.members.push(p);
  }
  for (const c of clusters) {
    const n = c.members.length;
    const rad = 10 + n * 1.7;
    c.members.forEach((p, i) => {
      const a = n === 1 ? -Math.PI / 2 : n === 2 ? (i === 0 ? 0 : Math.PI) : (i / n) * 6.283185307 - Math.PI / 2;
      if (n > 1) {
        p.x = c.cx + Math.cos(a) * rad;
        p.y = c.cy + Math.sin(a) * rad;
      }
      p.g._lx = Math.cos(a); p.g._ly = Math.sin(a);
    });
  }

  // 人物点：白描边 + 色芯，早期一眼能数清有几个活人。
  for (const p of personDots) {
    const color = p.g.faithful ? RED : p.g.color;
    const r = Math.max(3.2, base * 2.1);
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 2.1, 0, 6.283185307);
    ctx.fillStyle = 'rgba(10,12,16,0.88)'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 1.1, 0, 6.283185307);
    ctx.fillStyle = p.g.faithful ? 'rgba(255,235,230,0.92)' : 'rgba(230,225,210,0.78)'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283185307);
    ctx.fillStyle = color; ctx.fill();
    p.g._sx = p.x; p.g._sy = p.y; p.g._sr = r + 3;
  }

  return personDots;
}

// 迁徙弧线三层：
// 1. 人物轨迹——亚当、挪亚、亚伯拉罕、摩西、耶稣、保罗等走过的路（PATHS）。
// 2. 七十族从示拿分散——迁移中金色流动，落脚后留下淡痕，织成「从巴别到万国」的网。
// 3. 历史迁徙——雅利安人、突厥人、清教徒等（MIGRA_ROUTES），行进中标注名称。
export function drawRoutes(ctx, sim, map, opts) {
  if (!opts.routes) return;
  const drift = opts.drift || 0;
  const am = sim.am;
  const zoom = Math.max(1, map.zoomLevel);
  const lw = Math.max(0.6, Math.min(1.6, 1.1 / Math.sqrt(zoom)));
  const dashLen = Math.max(3, 6 / Math.sqrt(zoom));
  const gapLen = dashLen * 1.8;
  const offset = -(performance.now() * 0.025) % (dashLen + gapLen);
  const scr = (lon, lat, d = drift) => map.lonLatToScreen(lon, lat, d);

  const arc = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 6 || len > map.w * 3) return false;
    const mx = (a[0] + b[0]) / 2 - dy * 0.16;
    const my = (a[1] + b[1]) / 2 + dx * 0.16;
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(mx, my, b[0], b[1]);
    return true;
  };

  ctx.lineCap = 'round';

  // ── 1. 人物轨迹 ──
  ctx.lineWidth = lw;
  ctx.setLineDash([dashLen * 0.7, gapLen]);
  ctx.lineDashOffset = offset;
  for (const p of sim.persons) {
    const path = PATHS[p.id];
    if (!path) continue;
    if (!opts.visible.has(p.faithful ? 'faithful' : p.branch)) continue;
    const pd = p.paleoFixed ? 0 : drift;
    ctx.strokeStyle = p.faithful ? 'rgba(242,120,110,0.4)' : 'rgba(201,162,39,0.3)';
    ctx.beginPath();
    let started = false, last = null;
    for (let i = 0; i < path.length; i++) {
      const [t, ll] = path[i];
      if (t > am) {
        // 在当前段上插值出此刻位置，收尾。
        if (i > 0 && last) {
          const [t0, ll0] = path[i - 1];
          const f = Math.max(0, Math.min(1, (am - t0) / (t - t0 || 1)));
          const mid = [ll0[0] + (ll[0] - ll0[0]) * f, ll0[1] + (ll[1] - ll0[1]) * f];
          const s = scr(mid[0], mid[1], pd);
          ctx.lineTo(s[0], s[1]);
        }
        break;
      }
      const s = scr(ll[0], ll[1], pd);
      if (!started) { ctx.moveTo(s[0], s[1]); started = true; }
      else ctx.lineTo(s[0], s[1]);
      last = s;
    }
    ctx.stroke();
  }

  // ── 2. 分散网：七十族（创10）与洪水前的各族 ──
  // 迁移中：亮金流动；已落脚：淡金留痕（来源地→族居地），让「谁走到哪里」始终看得见。
  const isGroup = (g) => g.kind === 'nation' || g.kind === 'clan';
  ctx.setLineDash([dashLen, gapLen]);
  ctx.lineDashOffset = offset;
  ctx.beginPath();
  let moving = 0;
  for (const g of sim.groups) {
    if (!isGroup(g) || !g.from || g.dots < 1) continue;
    if (!g.migrating) continue;
    if (!opts.visible.has(g.branch) && !opts.visible.has('faithful')) continue;
    const d = g.paleoFixed ? 0 : drift;
    if (arc(scr(g.from[0], g.from[1], d), scr(g.loc[0], g.loc[1], d))) moving++;
  }
  if (moving) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = 'rgba(201,162,39,0.38)';
    ctx.stroke();
  }
  // 留痕（静态淡线）
  ctx.setLineDash([]);
  ctx.beginPath();
  let settled = 0;
  for (const g of sim.groups) {
    if (!isGroup(g) || !g.from || g.dots < 1 || g.migrating) continue;
    if (!opts.visible.has(g.branch) && !opts.visible.has('faithful')) continue;
    if (g.from[0] === g.home[0] && g.from[1] === g.home[1]) continue;
    const d = g.paleoFixed ? 0 : drift;
    if (arc(scr(g.from[0], g.from[1], d), scr(g.home[0], g.home[1], d))) settled++;
  }
  if (settled) {
    ctx.lineWidth = Math.max(0.4, lw * 0.6);
    ctx.strokeStyle = 'rgba(201,162,39,0.09)';
    ctx.stroke();
  }

  // ── 3. 历史迁徙路线 ──
  const SANS = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  for (const r of MIGRA_ROUTES) {
    const active = am >= r.start && am < r.start + r.dur;
    const recent = am >= r.start + r.dur && am < r.start + r.dur + 400;
    if (!active && !recent) continue;
    const red = r.branch === 'faithful';
    const rd = r.start < AM_FLOOD ? 0 : drift; // 洪水前路线画在超大陆原始坐标上
    const a = scr(r.from[0], r.from[1], rd);
    const b = scr(r.to[0], r.to[1], rd);
    if (active) {
      const t = (am - r.start) / r.dur;
      const e = t * t * (3 - 2 * t);
      const tip = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      ctx.setLineDash([dashLen, gapLen]);
      ctx.lineDashOffset = offset;
      ctx.lineWidth = lw * 1.2;
      ctx.strokeStyle = red ? 'rgba(242,120,110,0.55)' : 'rgba(226,190,96,0.5)';
      ctx.beginPath();
      if (arc(a, tip)) ctx.stroke();
      // 行进端点 + 名称
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], 2.6, 0, 6.283185307);
      ctx.fillStyle = red ? '#FF8A80' : '#E2BE60';
      ctx.fill();
      ctx.font = `10px ${SANS}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(10,12,16,0.9)';
      ctx.strokeText(r.name, tip[0] + 6, tip[1] - 4);
      ctx.fillStyle = red ? '#FFD9D2' : '#EFE0B8';
      ctx.fillText(r.name, tip[0] + 6, tip[1] - 4);
    } else {
      ctx.setLineDash([]);
      ctx.lineWidth = Math.max(0.4, lw * 0.6);
      ctx.strokeStyle = red ? 'rgba(242,120,110,0.14)' : 'rgba(226,190,96,0.12)';
      ctx.beginPath();
      if (arc(a, b)) ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
}

// 选中人物的亲属连线：父母（金）与子女（红/金），让谱系关系在图上可见。
export function drawKin(ctx, sim, map, selectedId, drift = 0) {
  const g = sim.groups.find((x) => x.id === selectedId && x.kind === 'person');
  if (!g) return;
  const pos = (p) => (p._sx != null ? [p._sx, p._sy] : map.lonLatToScreen(p.loc[0], p.loc[1], p.paleoFixed ? 0 : drift));
  const here = pos(g);
  const kin = [];
  if (g.parent) {
    const p = sim.persons.find((x) => x.id === g.parent);
    if (p) kin.push({ p, color: 'rgba(226,190,96,0.55)' });
  }
  if (g.mother) {
    const p = sim.persons.find((x) => x.id === g.mother);
    if (p) kin.push({ p, color: 'rgba(226,190,96,0.55)' });
  }
  for (const c of sim.persons) {
    if (c.parent === g.id || c.mother === g.id) {
      kin.push({ p: c, color: c.faithful ? 'rgba(242,120,110,0.6)' : 'rgba(226,190,96,0.45)' });
    }
  }
  if (!kin.length) return;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 3]);
  for (const k of kin) {
    const there = pos(k.p);
    ctx.beginPath();
    ctx.moveTo(here[0], here[1]);
    ctx.lineTo(there[0], there[1]);
    ctx.strokeStyle = k.color;
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

const SERIF = '"Source Han Serif SC","Noto Serif CJK SC","Songti SC","SimSun",serif';
const SANS = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Heiti SC",sans-serif';

// 标签：早期标人名（衬线、较大），后期标民族名（无衬线、较小）。
// 网格占位做碰撞避让，按优先级贪心放置，红线人物永远优先。
export function drawLabels(ctx, sim, map, opts) {
  const zoom = map.zoomLevel;
  const drift = opts.drift || 0;
  const cell = 9;
  const cols = Math.ceil(map.w / cell) + 1;
  const rows = Math.ceil(map.h / cell) + 1;
  const grid = new Uint8Array(cols * rows);
  const chosen = [];

  // 人物点精确占位：任何标签都不许盖住一个活人。
  const dotRects = [];
  for (const g of sim.groups) {
    if (g.kind !== 'person' || g._sx == null) continue;
    const r = (g._sr || 5) - 1;
    dotRects.push({ g, x0: g._sx - r, y0: g._sy - r, x1: g._sx + r, y1: g._sy + r });
  }

  const candidates = [];
  for (const g of sim.groups) {
    if (g.dots <= 0 && g.kind !== 'person') continue;
    const isPerson = g.kind === 'person';
    const branchKey = g.faithful || g.branch === 'faithful' ? 'faithful' : g.branch;
    if (!opts.visible.has(branchKey) && !(g.faithShare > 0 && opts.visible.has('faithful'))) continue;

    let show = false, size, font, priority;
    if (isPerson) {
      show = true;
      size = Math.max(12, Math.min(19, 13 + Math.log2(Math.max(1, zoom)) * 1.6));
      font = `${size}px ${SERIF}`;
      priority = (g.faithful ? 1000 : 600) + (g.priority || 0);
    } else {
      const minDots = zoom > 6 ? 1 : zoom > 2.5 ? 6 : 22;
      show = g.dots >= minDots || (g.branch === 'faithful' && g.dots >= 2);
      size = Math.max(10, Math.min(15, 10.5 + Math.log2(Math.max(1, zoom)) * 1.1));
      font = `${size}px ${SANS}`;
      priority = (g.branch === 'faithful' ? 500 : 200) + (g.priority || 0) + Math.log10(g.pop + 1) * 12;
    }
    if (!show) continue;

    const p = (isPerson && g._sx != null) ? [g._sx, g._sy] : map.lonLatToScreen(g.loc[0], g.loc[1], g.paleoFixed ? 0 : drift);
    if (!inView(p[0], p[1], map.w, map.h, 40)) continue;
    candidates.push({ g, x: p[0], y: p[1], size, font, priority, isPerson });
  }

  candidates.sort((a, b) => b.priority - a.priority);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  const maxLabels = opts.maxLabels || (map.w < 700 ? 46 : 130);

  for (const c of candidates) {
    if (chosen.length >= maxLabels) break;
    const text = c.g.name;
    ctx.font = c.font;
    const tw = ctx.measureText(text).width;
    const th = c.size * 1.15;
    const offset = c.isPerson ? Math.max(9, c.size * 0.85) : Math.max(7, c.size * 0.7);
    // 扇形展开的人物沿展开方向放标签，避免压住同簇邻点。
    const dx = c.isPerson ? (c.g._lx || 0) : 0;
    const dy = c.isPerson ? (c.g._ly == null ? -1 : c.g._ly) : -1;
    const cx = c.x + dx * (offset + (Math.abs(dx) > 0.5 ? tw / 2 : 0));
    const cy = c.y + dy * (offset + (Math.abs(dy) > 0.5 ? th / 2 : 0));
    const bx = cx - tw / 2 - 2;
    const by = cy - th / 2 - 1;
    const bw = tw + 4, bh = th + 2;
    if (bx < 2 || by < 2 || bx + bw > map.w - 2 || by + bh > map.h - 2) continue;

    const x0 = Math.max(0, Math.floor(bx / cell)), x1 = Math.min(cols - 1, Math.floor((bx + bw) / cell));
    const y0 = Math.max(0, Math.floor(by / cell)), y1 = Math.min(rows - 1, Math.floor((by + bh) / cell));
    let free = true;
    for (let gy = y0; gy <= y1 && free; gy++)
      for (let gx = x0; gx <= x1; gx++)
        if (grid[gy * cols + gx]) { free = false; break; }
    if (free) for (const d of dotRects) {
      if (d.g === c.g) continue;
      if (bx < d.x1 && bx + bw > d.x0 && by < d.y1 && by + bh > d.y0) { free = false; break; }
    }
    if (!free) continue;
    for (let gy = y0; gy <= y1; gy++)
      for (let gx = x0; gx <= x1; gx++) grid[gy * cols + gx] = 1;

    const ty = by + th / 2;
    const red = c.g.faithful || c.g.branch === 'faithful';
    ctx.lineWidth = c.isPerson ? 3.4 : 2.8;
    ctx.strokeStyle = 'rgba(10,12,16,0.94)';
    ctx.strokeText(text, cx, ty);
    ctx.fillStyle = red ? '#FFD9D2' : c.isPerson ? '#EFE6D0' : 'rgba(226,222,205,0.92)';
    ctx.fillText(text, cx, ty);

    if (c.isPerson) {
      const sr = c.g._sr || 5;
      const gap = (Math.abs(dx) > 0.5 ? tw / 2 : th / 2) + 1;
      ctx.beginPath();
      ctx.moveTo(c.x + dx * sr, c.y + dy * sr);
      ctx.lineTo(cx - dx * gap, cy - dy * gap);
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = red ? 'rgba(242,120,110,0.55)' : 'rgba(220,215,195,0.4)';
      ctx.stroke();
    }
    chosen.push({ g: c.g, x: bx, y: by, w: bw, h: bh, text });
    c.g._sx = c.x; c.g._sy = c.y;
  }

  return chosen;
}

// 命中测试：先查人物点，再查群体簇半径，取最近且优先级最高者。
export function hitTest(px, py, sim, map, labels, drift = 0) {
  for (let i = labels.length - 1; i >= 0; i--) {
    const l = labels[i];
    if (px >= l.x - 3 && px <= l.x + l.w + 3 && py >= l.y - 3 && py <= l.y + l.h + 3) return l.g;
  }
  let best = null, bestScore = Infinity;
  for (const g of sim.groups) {
    if (g.dots <= 0) continue;
    const p = map.lonLatToScreen(g.loc[0], g.loc[1], g.paleoFixed ? 0 : drift);
    const d = Math.hypot(px - p[0], py - p[1]);
    const reach = g.kind === 'person'
      ? (g._sr || 6) + 5
      : Math.max(11, Math.min(160, (g.spread || 1) * map.view.scale * 0.013));
    if (d > reach) continue;
    const score = d - (g.priority || 0) * 0.06;
    if (score < bestScore) { bestScore = score; best = g; }
  }
  return best;
}

// 自动跟随：算出当前活跃群体的经纬包围盒，供主程序拟合视图。
export function activeBounds(sim, drift = 0) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, n = 0;
  for (const g of sim.groups) {
    if (g.dots <= 0) continue;
    const pad = g.kind === 'person' ? 1.5 : Math.max(1.5, (g.spread || 1) * 0.55);
    const lon = g.loc[0], lat = g.loc[1];
    let dx = 0, dy = 0;
    if (drift > 0.01 && !g.paleoFixed) {
      const pid = plateOfLonLat(lon, lat);
      const pd = PLATE_DELTAS[pid];
      if (pd) { dx = pd[0] * drift; dy = pd[1] * drift; }
    }
    const [x1, y1] = project(lon - pad, Math.max(-85, lat - pad));
    const [x2, y2] = project(lon + pad, Math.min(85, lat + pad));
    minX = Math.min(minX, x1 + dx, x2 + dx); maxX = Math.max(maxX, x1 + dx, x2 + dx);
    minY = Math.min(minY, y1 + dy, y2 + dy); maxY = Math.max(maxY, y1 + dy, y2 + dy);
    n++;
  }
  if (!n) return null;
  return { minX, maxX, minY, maxY };
}

// 伊甸园标记：洪水前显示，超大陆上的金色星标 + 标签。
// 园子与园外繁衍地是两个位置——亚当夏娃被逐后才在园外生养众多。
export function drawEden(ctx, map, drift) {
  if (drift < 0.5) return;
  const alpha = Math.min(1, (drift - 0.5) * 2);
  const p = map.lonLatToScreen(EDEN.lon, EDEN.lat, 0); // 超大陆原始坐标，不随板块平移
  const x = p[0], y = p[1];
  if (x < -40 || x > map.w + 40 || y < -40 || y > map.h + 40) return;

  ctx.globalAlpha = alpha;

  // 光晕
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 18);
  glow.addColorStop(0, 'rgba(255,215,100,0.4)');
  glow.addColorStop(1, 'rgba(255,215,100,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 20, y - 20, 40, 40);

  // 星形标记
  const r = 6, ir = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : ir;
    const sx = x + Math.cos(a) * rad;
    const sy = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fillStyle = '#FFD764';
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = 'rgba(180,140,40,0.8)';
  ctx.stroke();

  // 标签
  ctx.font = `11px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(10,12,16,0.85)';
  ctx.strokeText(EDEN.name, x, y + 10);
  ctx.fillStyle = '#FFE9A8';
  ctx.fillText(EDEN.name, x, y + 10);

  ctx.globalAlpha = 1;
}

// 洪水动态：AM 1650–1668 之间蓝色水体渐涨渐退，1656 峰值时全地泛滥。
// 返回 true 表示仍在动画窗口内，主程序需持续重绘。
export function drawFlood(ctx, map, am) {
  if (am < 1650 || am > 1668) return false;
  const smooth = (t) => t * t * (3 - 2 * t);
  const up = smooth(Math.min(1, (am - 1650) / 6));
  const down = smooth(Math.min(1, (1668 - am) / 12));
  const k = Math.min(up, down);
  if (k <= 0.01) return false;
  const w = map.w, h = map.h;
  const now = performance.now() * 0.001;

  ctx.save();
  ctx.globalAlpha = 0.30 * k;
  ctx.fillStyle = '#2E6FB8';
  ctx.fillRect(0, 0, w, h);

  // 多层正弦波，模拟水势涌动
  ctx.globalAlpha = 0.22 * k;
  ctx.strokeStyle = '#9CC8F0';
  ctx.lineWidth = 1.2;
  for (let layer = 0; layer < 4; layer++) {
    const yBase = h * (0.2 + layer * 0.2);
    const amp = 6 + layer * 3;
    const speed = 0.8 + layer * 0.35;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const y = yBase + Math.sin(x * 0.02 + now * speed + layer * 1.7) * amp
        + Math.sin(x * 0.007 - now * 0.5) * amp * 0.6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  if (k > 0.45) {
    ctx.globalAlpha = Math.min(1, (k - 0.45) * 2.2);
    ctx.font = `600 15px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(8,14,24,0.9)';
    ctx.strokeText('洪水泛滥 · 天下高山都淹没了', w / 2, h * 0.12);
    ctx.fillStyle = '#CFE4FA';
    ctx.fillText('洪水泛滥 · 天下高山都淹没了', w / 2, h * 0.12);
    ctx.font = `11px ${SANS}`;
    ctx.strokeText('创7:19-20 · AM 1656', w / 2, h * 0.12 + 20);
    ctx.fillStyle = '#9CC8F0';
    ctx.fillText('创7:19-20 · AM 1656', w / 2, h * 0.12 + 20);
  }
  ctx.restore();
  return true;
}

// 地标：巴别塔、会幕、圣殿、主要教堂。在 from–to 年间显示，附名称与年代。
export function drawLandmarks(ctx, map, am, drift, visible) {
  const zoom = map.zoomLevel;
  const showText = zoom > 1.4;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  for (const lm of LANDMARKS) {
    if (am < lm.from || (lm.to != null && am >= lm.to)) continue;
    if (!visible.has('faithful') && lm.icon !== 'temple' && lm.id !== 'lm-babel' && lm.id !== 'lm-tabernacle') continue;
    const p = map.lonLatToScreen(lm.loc[0], lm.loc[1], drift);
    const x = p[0], y = p[1];
    if (x < -30 || x > map.w + 30 || y < -30 || y > map.h + 30) continue;

    ctx.save();
    // 光晕
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 14);
    glow.addColorStop(0, 'rgba(255,225,140,0.30)');
    glow.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 14, y - 14, 28, 28);

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#FFE9A8';
    ctx.fillStyle = 'rgba(30,24,12,0.85)';
    if (lm.icon === 'church') {
      // 十字架
      ctx.beginPath();
      ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7);
      ctx.moveTo(x - 4.5, y - 2.5); ctx.lineTo(x + 4.5, y - 2.5);
      ctx.stroke();
    } else if (lm.icon === 'tabernacle') {
      // 帐幕：三角帐篷
      ctx.beginPath();
      ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y + 6); ctx.lineTo(x - 7, y + 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // 圣殿 / 塔：山墙 + 柱
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 2); ctx.lineTo(x, y - 8); ctx.lineTo(x + 7, y - 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 5, y); ctx.lineTo(x - 5, y + 6);
      ctx.moveTo(x, y); ctx.lineTo(x, y + 6);
      ctx.moveTo(x + 5, y); ctx.lineTo(x + 5, y + 6);
      ctx.moveTo(x - 7, y + 7); ctx.lineTo(x + 7, y + 7);
      ctx.stroke();
    }

    if (showText) {
      ctx.font = `10.5px ${SERIF}`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10,12,16,0.92)';
      ctx.strokeText(lm.name, x, y + 11);
      ctx.fillStyle = '#FFE9A8';
      ctx.fillText(lm.name, x, y + 11);
    }
    ctx.restore();
  }
}
// 现代都会区注记：环 = 都会区人口量级，红弧 = 该城信徒比例（○ 推测）。
// 只做标注，不计入世界人口——城市人口已在所属省份/国家之内。
// 返回 [{ c, x, y, r }] 供命中测试使用。
export function drawCities(ctx, map, am, drift, labels) {
  const k = Math.max(0, Math.min(1, (am - 5660) / 60));
  if (k <= 0) return [];
  const zoom = map.zoomLevel;
  const hits = [];
  const boxes = (labels || []).map((l) => ({ x: l.x, y: l.y, w: l.w, h: l.h }));
  ctx.save();
  ctx.globalAlpha = k;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const c of CITIES) {
    const p = map.lonLatToScreen(c.loc[0], c.loc[1], drift);
    const x = p[0], y = p[1];
    if (!inView(x, y, map.w, map.h, 14)) continue;
    const r = 3 + Math.min(3.4, Math.max(0, Math.log10(Math.max(1000, c.pop)) - 4));
    hits.push({ c, x, y, r });

    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
    ctx.fillStyle = 'rgba(16,14,11,0.92)'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(226,216,192,0.72)'; ctx.stroke();
    if (c.faithShare > 0) {
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 6.2832 * Math.min(1, c.faithShare));
      ctx.lineWidth = 2.1; ctx.strokeStyle = RED; ctx.stroke();
    }
    if (zoom > 1.7) {
      ctx.font = `10px ${SANS}`;
      const tw = ctx.measureText(c.name).width;
      const box = { x: x + r + 4, y: y - 6, w: tw + 3, h: 12 };
      if (box.x + box.w < map.w - 4 && !boxes.some((b) => clash(b, box))) {
        boxes.push(box);
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,12,16,0.92)';
        ctx.strokeText(c.name, box.x + 1, y);
        ctx.fillStyle = '#F0E6D0';
        ctx.fillText(c.name, box.x + 1, y);
      }
    }
  }
  ctx.restore();
  return hits;
}

function clash(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
