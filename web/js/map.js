import { project, unproject, WORLD } from './projection.js';
import { plateOfLonLat, PLATE_DELTAS, PLATES, SUPERCONTINENT_COORDS, EDEN } from './plates.js';
import { CONTINENT_LINES } from './borders.js';

const MASK_W = 1440;
const MASK_H = 720;
const SERIF = '"Source Han Serif SC","Noto Serif CJK SC","Songti SC","SimSun",serif';

export class WorldMap {
  constructor(geojson) {
    this.features = geojson.features;
    this.view = { scale: 1, ox: 0, oy: 0 };
    this.w = 1; this.h = 1; this.dpr = 1;
    this.minScale = 1; this.maxScale = 1e5;
    this.admin1Path = null;
    this._buildPaths();
    this._buildLinePaths();
    this._buildPlatePaths();
    this._buildSupercontinentPath();
    this._buildLandMask();
    this._buildSuperMask();
    this._buildTexture();
  }

  _rings() {
    const out = [];
    for (const f of this.features) {
      const g = f.geometry;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      for (const poly of polys) for (const ring of poly) out.push(ring);
    }
    return out;
  }

  _buildPaths() {
    this.landPath = new Path2D();
    this.borderPath = new Path2D();
    const rings = this._rings();
    for (const ring of rings) {
      for (let i = 0; i < ring.length; i++) {
        const [x, y] = project(ring[i][0], ring[i][1]);
        if (i === 0) { this.landPath.moveTo(x, y); this.borderPath.moveTo(x, y); }
        else { this.landPath.lineTo(x, y); this.borderPath.lineTo(x, y); }
      }
      this.landPath.closePath();
      this.borderPath.closePath();
    }

    this.graticulePath = new Path2D();
    for (let lat = -60; lat <= 60; lat += 30) {
      const a = project(-180, lat), b = project(180, lat);
      this.graticulePath.moveTo(a[0], a[1]);
      this.graticulePath.lineTo(b[0], b[1]);
    }
    for (let lon = -180; lon <= 180; lon += 30) {
      for (let lat = -90; lat <= 90; lat += 5) {
        const [x, y] = project(lon, lat);
        if (lat === -90) this.graticulePath.moveTo(x, y);
        else this.graticulePath.lineTo(x, y);
      }
    }

    this.outlinePath = new Path2D();
    for (let lat = 90; lat >= -90; lat -= 5) {
      const [x, y] = project(180, lat);
      lat === 90 ? this.outlinePath.moveTo(x, y) : this.outlinePath.lineTo(x, y);
    }
    for (let lon = 180; lon >= -180; lon -= 5) {
      const [x, y] = project(lon, -90);
      this.outlinePath.lineTo(x, y);
    }
    for (let lat = -90; lat <= 90; lat += 5) {
      const [x, y] = project(-180, lat);
      this.outlinePath.lineTo(x, y);
    }
    for (let lon = -180; lon <= 180; lon += 5) {
      const [x, y] = project(lon, 90);
      this.outlinePath.lineTo(x, y);
    }
    this.outlinePath.closePath();
  }

  _linesPath(lines) {
    const p = new Path2D();
    for (const ln of lines) {
      for (let i = 0; i < ln.length; i++) {
        const [x, y] = project(ln[i][0], ln[i][1]);
        if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
      }
    }
    return p;
  }

  _buildLinePaths() {
    this.continentPath = this._linesPath(CONTINENT_LINES.map((x) => x.coords));
  }

  // 省界：Natural Earth 50m Admin-1 界线（仅收录幅员较大的 9 个国家）。
  setAdmin1(geojson) {
    const lines = [];
    for (const f of (geojson.features || [])) {
      const g = f.geometry;
      if (!g) continue;
      if (g.type === 'LineString') lines.push(g.coordinates);
      else if (g.type === 'MultiLineString') for (const ln of g.coordinates) lines.push(ln);
    }
    this.admin1Path = this._linesPath(lines);
    this.admin1Count = lines.length;
  }

  // 按板块分组构建路径，用于板块漂移渲染
  _buildPlatePaths() {
    this.platePaths = new Map();
    for (const id of Object.keys(PLATES)) {
      this.platePaths.set(id, { land: new Path2D(), border: new Path2D() });
    }
    for (const f of this.features) {
      const g = f.geometry;
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      // 用第一个点判断板块归属
      const firstPt = polys[0][0][0];
      const plateId = plateOfLonLat(firstPt[0], firstPt[1]);
      const paths = this.platePaths.get(plateId);
      if (!paths) continue;
      for (const poly of polys) {
        for (const ring of poly) {
          for (let i = 0; i < ring.length; i++) {
            const [x, y] = project(ring[i][0], ring[i][1]);
            if (i === 0) { paths.land.moveTo(x, y); paths.border.moveTo(x, y); }
            else { paths.land.lineTo(x, y); paths.border.lineTo(x, y); }
          }
          paths.land.closePath();
          paths.border.closePath();
        }
      }
    }
  }

  // 超大陆路径：洪水前所有陆地聚合为一块
  _buildSupercontinentPath() {
    this.supercontinentPath = new Path2D();
    for (let i = 0; i < SUPERCONTINENT_COORDS.length; i++) {
      const [lon, lat] = SUPERCONTINENT_COORDS[i];
      const [x, y] = project(lon, lat);
      if (i === 0) this.supercontinentPath.moveTo(x, y);
      else this.supercontinentPath.lineTo(x, y);
    }
    this.supercontinentPath.closePath();
  }

  // 等距圆柱栅格化一次，之后判断「这个点在不在陆地上」是 O(1)。
  _buildLandMask() {
    const c = document.createElement('canvas');
    c.width = MASK_W; c.height = MASK_H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    for (const ring of this._rings()) {
      g.beginPath();
      for (let i = 0; i < ring.length; i++) {
        const x = ((ring[i][0] + 180) / 360) * MASK_W;
        const y = ((90 - ring[i][1]) / 180) * MASK_H;
        i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.closePath();
      g.fill();
    }
    const data = g.getImageData(0, 0, MASK_W, MASK_H).data;
    this.mask = new Uint8Array(MASK_W * MASK_H);
    for (let i = 0; i < this.mask.length; i++) this.mask[i] = data[i * 4 + 3] > 0 ? 1 : 0;
  }

  isLand(lon, lat) {
    if (lat > 89.5 || lat < -89.5) return false;
    const x = Math.floor(((lon + 180) / 360) * MASK_W);
    const y = Math.floor(((90 - lat) / 180) * MASK_H);
    if (x < 0 || x >= MASK_W || y < 0 || y >= MASK_H) return false;
    return this.mask[y * MASK_W + x] === 1;
  }

  // 超大陆陆域掩膜：洪水前点阵用它校验落点（而非现代海陆掩膜）。
  _buildSuperMask() {
    const c = document.createElement('canvas');
    c.width = MASK_W; c.height = MASK_H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < SUPERCONTINENT_COORDS.length; i++) {
      const x = ((SUPERCONTINENT_COORDS[i][0] + 180) / 360) * MASK_W;
      const y = ((90 - SUPERCONTINENT_COORDS[i][1]) / 180) * MASK_H;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    const data = g.getImageData(0, 0, MASK_W, MASK_H).data;
    this.superMask = new Uint8Array(MASK_W * MASK_H);
    for (let i = 0; i < this.superMask.length; i++) this.superMask[i] = data[i * 4 + 3] > 0 ? 1 : 0;
  }

  isSuperLand(lon, lat) {
    if (lat > 89.5 || lat < -89.5) return false;
    const x = Math.floor(((lon + 180) / 360) * MASK_W);
    const y = Math.floor(((90 - lat) / 180) * MASK_H);
    if (x < 0 || x >= MASK_W || y < 0 || y >= MASK_H) return false;
    return this.superMask[y * MASK_W + x] === 1;
  }

  // 程序化羊皮纸纹理：避免引入外部图片资产，也避免部署后的跨域问题。
  // 降低噪声幅度与对比度，避免高频噪点造成视觉疲劳。
  _buildTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const g = c.getContext('2d');
    const img = g.createImageData(size, size);
    let seed = 20261109;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < size * size; i++) {
      const v = 26 + rnd() * 8;
      img.data[i * 4] = v * 1.05;
      img.data[i * 4 + 1] = v * 0.99;
      img.data[i * 4 + 2] = v * 0.88;
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    this.texture = c;
  }

  resize(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr;
    const worldW = WORLD.maxX - WORLD.minX;
    const worldH = WORLD.maxY - WORLD.minY;
    this.minScale = Math.min(w / worldW, h / worldH) * 0.9;
    this.maxScale = this.minScale * 260;
    this.fit();
  }

  fit() {
    const worldW = WORLD.maxX - WORLD.minX;
    const worldH = WORLD.maxY - WORLD.minY;
    this.view.scale = Math.min(this.w / worldW, this.h / worldH) * 0.94;
    this.view.ox = this.w / 2;
    this.view.oy = this.h / 2;
  }

  toScreen(x, y) {
    return [x * this.view.scale + this.view.ox, y * this.view.scale + this.view.oy];
  }

  toWorld(px, py) {
    return [(px - this.view.ox) / this.view.scale, (py - this.view.oy) / this.view.scale];
  }

  lonLatToScreen(lon, lat, drift = 0) {
    const [x, y] = project(lon, lat);
    if (drift > 0.01) {
      const plateId = plateOfLonLat(lon, lat);
      const delta = PLATE_DELTAS[plateId];
      if (delta) {
        return this.toScreen(x + delta[0] * drift, y + delta[1] * drift);
      }
    }
    return this.toScreen(x, y);
  }

  screenToLonLat(px, py) {
    const [x, y] = this.toWorld(px, py);
    return unproject(x, y);
  }

  panBy(dx, dy) {
    this.view.ox += dx;
    this.view.oy += dy;
    this._clampPan();
  }

  zoomAt(px, py, factor) {
    const s = this.view.scale;
    const next = Math.max(this.minScale * 0.85, Math.min(this.maxScale, s * factor));
    if (next === s) return;
    const [wx, wy] = this.toWorld(px, py);
    this.view.scale = next;
    this.view.ox = px - wx * next;
    this.view.oy = py - wy * next;
    this._clampPan();
  }

  _clampPan() {
    // 允许适度越界，但不让地图被拖到完全看不见。
    const s = this.view.scale;
    const halfW = (WORLD.maxX - WORLD.minX) * s * 0.5;
    const halfH = (WORLD.maxY - WORLD.minY) * s * 0.5;
    const mx = Math.max(halfW * 0.9, this.w * 0.4);
    const my = Math.max(halfH * 0.9, this.h * 0.4);
    this.view.ox = Math.max(this.w / 2 - mx, Math.min(this.w / 2 + mx, this.view.ox));
    this.view.oy = Math.max(this.h / 2 - my, Math.min(this.h / 2 + my, this.view.oy));
  }

  get zoomLevel() {
    return this.view.scale / this.minScale;
  }

  drawBase(ctx, drift = 0, layers = {}) {
    const { scale, ox, oy } = this.view;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 海洋：冷调深底 + 低对比纹理，降低视觉疲劳。
    ctx.fillStyle = '#10131a';
    ctx.fillRect(0, 0, this.w, this.h);
    if (this.texturePattern == null) this.texturePattern = ctx.createPattern(this.texture, 'repeat');
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = this.texturePattern;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalAlpha = 1;

    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
    const px = 1 / scale; // 世界坐标下「一屏幕像素」的宽度

    // 超大陆与板块连续过渡：超大陆随 drift 降低渐隐，板块边滑移边渐显，
    // 全程交叉淡化，避免在固定阈值处突然「换图」。
    if (drift > 0.01) {
      const plateAlpha = Math.max(0, Math.min(1, (0.85 - drift) / 0.5));
      const superAlpha = Math.max(0, Math.min(1, (drift - 0.25) / 0.5));

      if (plateAlpha > 0) {
        ctx.globalAlpha = plateAlpha;
        for (const [plateId, paths] of this.platePaths) {
          const delta = PLATE_DELTAS[plateId];
          if (!delta) continue;
          ctx.save();
          ctx.translate(delta[0] * drift, delta[1] * drift);
          ctx.fillStyle = '#32363c';
          ctx.fill(paths.land, 'evenodd');
          ctx.lineWidth = px * 0.7;
          ctx.strokeStyle = 'rgba(180,190,200,0.28)';
          ctx.stroke(paths.border);
          ctx.lineWidth = px * 1.1;
          ctx.strokeStyle = 'rgba(210,220,230,0.5)';
          ctx.stroke(paths.land);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }

      if (superAlpha > 0) {
        ctx.globalAlpha = superAlpha;
        ctx.fillStyle = '#32363c';
        ctx.fill(this.supercontinentPath);
        ctx.lineWidth = px * 1.1;
        ctx.strokeStyle = `rgba(210,220,230,${0.42 * superAlpha})`;
        ctx.stroke(this.supercontinentPath);
        ctx.globalAlpha = 1;
      }
    } else {
      // 无漂移，使用原始路径
      ctx.fillStyle = '#32363c';
      ctx.fill(this.landPath, 'evenodd');
      ctx.lineWidth = px * 0.7;
      ctx.strokeStyle = 'rgba(180,190,200,0.28)';
      ctx.stroke(this.borderPath);
      ctx.lineWidth = px * 1.1;
      ctx.strokeStyle = 'rgba(210,220,230,0.5)';
      ctx.stroke(this.landPath);
    }

    // 行政边界叠加层：只在板块基本到位（drift 小）时绘制，古地理上没有今天的线。
    const noDrift = drift < 0.3;
    if (layers.borders && noDrift) {
      ctx.lineWidth = px * 1.2;
      ctx.strokeStyle = 'rgba(200,180,130,0.55)';
      ctx.setLineDash([px * 3, px * 2]);
      ctx.stroke(this.borderPath);
      ctx.setLineDash([]);
    }
    if (layers.provinces && this.admin1Path && noDrift) {
      ctx.lineWidth = px * 0.8;
      ctx.strokeStyle = 'rgba(176,166,142,0.40)';
      ctx.setLineDash([px * 1.5, px * 1.8]);
      ctx.stroke(this.admin1Path);
      ctx.setLineDash([]);
    }
    if (layers.continents && noDrift) {
      ctx.lineWidth = px * 2.0;
      ctx.strokeStyle = 'rgba(226,182,74,0.70)';
      ctx.setLineDash([px * 9, px * 3, px * 2, px * 3]);
      ctx.stroke(this.continentPath);
      ctx.setLineDash([]);
    }

    ctx.lineWidth = px * 0.6;
    ctx.strokeStyle = 'rgba(150,160,170,0.14)';
    ctx.stroke(this.graticulePath);

    ctx.lineWidth = px * 1.6;
    ctx.strokeStyle = 'rgba(180,190,200,0.48)';
    ctx.stroke(this.outlinePath);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._drawVignette(ctx);
    if (layers.continents && noDrift) this._drawContinentLabels(ctx);
  }

  _drawContinentLabels(ctx) {
    if (this.zoomLevel < 1.5) return;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `11px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ln of CONTINENT_LINES) {
      const [sx, sy] = this.lonLatToScreen(ln.label[0], ln.label[1]);
      if (sx < 40 || sy < 24 || sx > this.w - 40 || sy > this.h - 24) continue;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10,8,5,0.85)';
      ctx.strokeText(ln.name, sx, sy);
      ctx.fillStyle = '#E2B64A';
      ctx.fillText(ln.name, sx, sy);
    }
  }

  _drawVignette(ctx) {
    const r = Math.max(this.w, this.h) * 0.78;
    const g = ctx.createRadialGradient(this.w / 2, this.h / 2, r * 0.45, this.w / 2, this.h / 2, r);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);
  }
}