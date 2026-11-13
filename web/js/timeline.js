import { EVENTS, AM_NOW, amToYear, formatYear } from './data.js';
import { worldPopulation } from './model.js';

// 分段拉伸的时间刻度。线性铺开会让洪水→巴别那 101 年只占 1.7% 轨道，拖不准。
// 教会时代近两千年同样不能被挤成一条缝：近四成轨道留给公元以后。
const KNOTS = [
  [0.00, 1],
  [0.18, 1656],
  [0.26, 1757],
  [0.34, 1948],
  [0.42, 2448],
  [0.52, 3040],
  [0.58, 3761],
  [0.62, 3794],
  [0.74, 4500],
  [0.86, 5287],
  [1.00, AM_NOW],
];

const MAJOR = new Set([1, 1656, 1757, 1948, 2448, 3794, AM_NOW]);

export function trackToAm(t) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < KNOTS.length; i++) {
    if (t <= KNOTS[i][0]) {
      const [t0, a0] = KNOTS[i - 1], [t1, a1] = KNOTS[i];
      const f = (t - t0) / (t1 - t0 || 1);
      return Math.round(a0 + (a1 - a0) * f);
    }
  }
  return AM_NOW;
}

export function amToTrack(am) {
  am = Math.max(1, Math.min(AM_NOW, am));
  for (let i = 1; i < KNOTS.length; i++) {
    if (am <= KNOTS[i][1]) {
      const [t0, a0] = KNOTS[i - 1], [t1, a1] = KNOTS[i];
      const f = (am - a0) / (a1 - a0 || 1);
      return t0 + (t1 - t0) * f;
    }
  }
  return 1;
}

const ERA_BANDS = [
  [0.00, 0.18, 'rgba(185,174,147,0.055)'],
  [0.18, 0.26, 'rgba(255,59,48,0.075)'],
  [0.26, 0.52, 'rgba(201,162,39,0.055)'],
  [0.52, 0.62, 'rgba(47,191,155,0.05)'],
  [0.62, 1.00, 'rgba(255,59,48,0.05)'],
];

export class Timeline {
  constructor(canvas, eventsEl, axisEl, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.eventsEl = eventsEl;
    this.axisEl = axisEl;
    this.opts = opts;
    this.t = 0;
    this.w = 1; this.h = 1; this.dpr = 1;
    this._buildEvents();
    this._buildAxis();
  }

  _buildEvents() {
    this.eventsEl.textContent = '';
    this.eventButtons = [];
    for (const ev of EVENTS) {
      const t = amToTrack(ev.am);
      const b = document.createElement('button');
      // 首尾事件的提示框改单边对齐，否则会撑出横向滚动条。
      const side = t > 0.86 ? ' edge-r' : t < 0.14 ? ' edge-l' : '';
      b.className = 'tl-ev' + (MAJOR.has(ev.am) ? ' major' : '') + side;
      b.style.left = `${t * 100}%`;
      b.type = 'button';
      b.setAttribute('aria-label', `${ev.name}，${formatYear(ev.am)}`);
      b.appendChild(document.createElement('i'));
      const tip = document.createElement('span');
      tip.textContent = `${ev.name} · AM ${ev.am} · ${formatYear(ev.am)}`;
      b.appendChild(tip);
      b.addEventListener('click', (e) => { e.stopPropagation(); this.opts.onJump(ev.am, ev); });
      this.eventsEl.appendChild(b);
      this.eventButtons.push({ ev, el: b, t });
    }
  }

  _buildAxis() {
    this.axisEl.textContent = '';
    this.axisLabels = [];
    for (const [t, am] of KNOTS) {
      const d = document.createElement('div');
      d.className = 'ax';
      d.style.left = `${t * 100}%`;
      const { era, year } = amToYear(am);
      const b = document.createElement('b');
      b.textContent = `AM ${am}`;
      const s = document.createElement('span');
      s.textContent = era === 'BCE' ? `前${year}` : `${year} CE`;
      d.append(b, s);
      if (t === 0) d.style.transform = 'translateX(0)';
      if (t === 1) d.style.transform = 'translateX(-100%)';
      this.axisEl.appendChild(d);
      this.axisLabels.push({ el: d, t });
    }
  }

  resize(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this._cullAxis();
    this.draw();
  }

  // 窄屏只保留首尾与关键桩，避免轴标签互相压住。
  _cullAxis() {
    const narrow = this.w < 560;
    const keep = new Set([0, 0.18, 0.26, 0.62, 1]);
    for (const a of this.axisLabels) {
      a.el.style.display = (narrow && !keep.has(a.t)) ? 'none' : '';
    }
    for (const b of this.eventButtons) {
      b.el.style.display = (narrow && !MAJOR.has(b.ev.am)) ? 'none' : '';
    }
  }

  setT(t) { this.t = t; this.draw(); }

  draw() {
    const ctx = this.ctx, w = this.w, h = this.h, dpr = this.dpr;
    if (w < 2 || h < 2) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (const [t0, t1, color] of ERA_BANDS) {
      ctx.fillStyle = color;
      ctx.fillRect(t0 * w, 0, (t1 - t0) * w, h);
    }

    // 轨道在横屏手机上只有 20px 高，固定的上下留白会把曲线压成一条线。
    const top = Math.min(15, h * 0.22);
    const bottom = h - Math.min(9, h * 0.2);
    const span = bottom - top;
    const LOGMAX = 10;
    const yOf = (pop) => bottom - (Math.log10(Math.max(1, pop)) / LOGMAX) * span;

    // 人口曲线：对数纵轴，洪水处是唯一断崖。
    const N = Math.max(120, Math.min(700, Math.round(w)));
    ctx.beginPath();
    ctx.moveTo(0, bottom);
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const am = trackToAm(t);
      ctx.lineTo(t * w, yOf(worldPopulation(am, this.opts.floodPeak())));
    }
    ctx.lineTo(w, bottom);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, 'rgba(201,162,39,0.34)');
    grad.addColorStop(1, 'rgba(201,162,39,0.03)');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const y = yOf(worldPopulation(trackToAm(t), this.opts.floodPeak()));
      i === 0 ? ctx.moveTo(t * w, y) : ctx.lineTo(t * w, y);
    }
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(226,190,96,0.72)';
    ctx.stroke();

    // 洪水断崖标一条红线，提醒这里不是数据缺失而是灭世。
    const tf = amToTrack(1656);
    ctx.beginPath();
    ctx.moveTo(tf * w, top - 3);
    ctx.lineTo(tf * w, bottom);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,59,48,0.5)';
    ctx.setLineDash([2, 2]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(0, bottom + 0.5);
    ctx.lineTo(w, bottom + 0.5);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(122,106,69,0.45)';
    ctx.stroke();

    const x = this.t * w;
    ctx.beginPath();
    ctx.moveTo(x, 1);
    ctx.lineTo(x, h - 1);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255,233,168,0.85)';
    ctx.stroke();
  }
}