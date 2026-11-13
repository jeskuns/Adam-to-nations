import {
  PEOPLE, PRE_FLOOD_CLANS, POST_FLOOD_CLANS, CLAN_OF, CLAN_OF_AFTER_FLOOD, NATIONS, COVENANT_GROUPS,
  CHURCHES, MODERN_PEOPLES, ADMIN1_ALL, HIST_REGIONS, POP_ANCHORS, BRANCHES,
  AM_FLOOD, AM_BABEL, ARARAT, MIGRA_ROUTES,
} from './data.js';
import { geoDelta } from './projection.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ramp = (am, start, dur) => (dur <= 0 ? (am >= start ? 1 : 0) : clamp((am - start) / dur, 0, 1));

// 同一分支内的不同民族用色系深浅区分：基于 id 哈希产生稳定的色相/饱和度/明度偏移。
const BRANCH_HUE_SHIFT = { japheth: -8, ham: 6, shem: -4, faithful: 0, adam: 0, cain: 0 };
const BRANCH_SAT_SHIFT = { japheth: 8, ham: -5, shem: 6, faithful: 0, adam: 0, cain: 0 };

function hashShade(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}

export function shadeColor(hexColor, branch, id) {
  const rnd = hashShade(id);
  const hShift = BRANCH_HUE_SHIFT[branch] || 0;
  const sShift = BRANCH_SAT_SHIFT[branch] || 0;
  const r = parseInt(hexColor.slice(1, 3), 16) / 255;
  const g = parseInt(hexColor.slice(3, 5), 16) / 255;
  const b = parseInt(hexColor.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  h = ((h * 360 + hShift + (rnd - 0.5) * 8) % 360 + 360) % 360;
  s = clamp(s * 100 + sShift + (rnd - 0.5) * 10, 15, 95);
  l = clamp(l * 100 + (rnd - 0.5) * 12, 30, 78);
  const hd = h / 60;
  const c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100;
  const x = c * (1 - Math.abs(hd % 2 - 1));
  const m = l / 100 - c / 2;
  let r2, g2, b2;
  if (hd < 1) [r2, g2, b2] = [c, x, 0];
  else if (hd < 2) [r2, g2, b2] = [x, c, 0];
  else if (hd < 3) [r2, g2, b2] = [0, c, x];
  else if (hd < 4) [r2, g2, b2] = [0, x, c];
  else if (hd < 5) [r2, g2, b2] = [x, 0, c];
  else [r2, g2, b2] = [c, 0, x];
  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r2)}${toHex(g2)}${toHex(b2)}`;
}

// 对数插值：人口跨 10 个数量级，线性插值会让洪水前的增长完全看不见。
function logLerp(a, b, t) {
  if (a <= 0) return b * t;
  if (b <= 0) return a * (1 - t);
  return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);
}

export function worldPopulation(am, floodPeak) {
  const pts = POP_ANCHORS.map((p) => ({ am: p.am, pop: p.pop === null ? floodPeak : p.pop }));
  if (am <= pts[0].am) return pts[0].pop;
  for (let i = 1; i < pts.length; i++) {
    if (am <= pts[i].am) {
      const t = (am - pts[i - 1].am) / (pts[i].am - pts[i - 1].am);
      // 洪水断崖用线性，避免对数插值把「一夜归零」抹成斜坡。
      const cliff = pts[i - 1].am === 1655 || pts[i].am === 1656;
      return cliff
        ? pts[i - 1].pop + (pts[i].pop - pts[i - 1].pop) * t
        : logLerp(pts[i - 1].pop, pts[i].pop, t);
    }
  }
  return pts[pts.length - 1].pop;
}

// 关键人物的迁移路径。其余人物固定在锚点。渲染层用同一份数据画轨迹。
// 洪水前人物（亚当、夏娃、该隐）的路径用超大陆坐标（paleo），渲染时不做板块平移：
// 亚当夏娃被逐出伊甸园→园外繁衍；该隐从园外东迁到挪得。挪亚的路径只记洪水后（方舟→亚拉腊）。
export const PATHS = {
  noah: [[1656, ARARAT], [1657, ARARAT], [2006, [44.5, 36.0]]],
  'noah-wife': [[1656, ARARAT], [1657, ARARAT], [2000, [44.6, 36.1]]],
  terah: [[1878, [46.1, 31.0]], [1948, [46.1, 31.0]], [2023, [39.0, 36.8]], [2083, [39.0, 36.8]]],
  abraham: [[1948, [46.1, 31.0]], [2022, [46.1, 31.0]], [2023, [39.0, 36.8]], [2024, [35.2, 31.8]], [2123, [35.0, 31.5]]],
  sarah: [[1958, [46.0, 31.1]], [2023, [39.0, 36.8]], [2024, [35.2, 31.8]], [2085, [35.1, 31.6]]],
  jacob: [[2108, [35.0, 32.0]], [2237, [35.0, 32.0]], [2238, [31.8, 30.6]], [2255, [31.8, 30.6]]],
  cain: [[15, [50, 24]], [132, [50, 24]], [160, [78, 20]], [800, [78, 20]]],
  'cain-wife': [[20, [50, 24]], [132, [50, 24]], [160, [78, 20]], [780, [78, 20]]],
  adam: [[1, [40, 28]], [6, [40, 28]], [12, [50, 24]], [930, [50, 24]]],
  eve: [[1, [40, 28]], [6, [40, 28]], [12, [50, 24]], [900, [50, 24]]],
  moses: [[2368, [31.8, 30.6]], [2408, [31.8, 30.6]], [2409, [34.5, 28.5]], [2447, [34.5, 28.5]], [2448, [31.8, 30.6]], [2488, [35.7, 31.8]]],
  jesus: [[3761, [35.2, 31.7]], [3764, [35.3, 32.7]], [3791, [35.3, 32.7]], [3792, [35.5, 32.0]], [3794, [35.2, 31.8]]],
  paul: [[3770, [34.9, 36.9]], [3795, [34.9, 36.9]], [3797, [35.2, 31.8]], [3800, [36.2, 36.2]], [3812, [25.0, 38.5]], [3820, [12.5, 41.9]], [3828, [12.5, 41.9]]],
};

// 雅各众子：生于哈兰，AM 2238 随全家下埃及歌珊地。
const HARAN = [39.0, 36.8], GOSHEN = [31.8, 30.6];
for (const p of PEOPLE) {
  if (p.family === 'jacob-sons' && p.died != null) {
    PATHS[p.id] = [[p.born, HARAN], [2237, HARAN], [2238, GOSHEN], [p.died, GOSHEN]];
  }
}

function pathPosition(id, am, fallback) {
  const path = PATHS[id];
  if (!path) return fallback;
  if (am <= path[0][0]) return path[0][1];
  for (let i = 1; i < path.length; i++) {
    if (am <= path[i][0]) {
      const t = (am - path[i - 1][0]) / (path[i][0] - path[i - 1][0] || 1);
      return [
        path[i - 1][1][0] + (path[i][1][0] - path[i - 1][1][0]) * t,
        path[i - 1][1][1] + (path[i][1][1] - path[i - 1][1][1]) * t,
      ];
    }
  }
  return path[path.length - 1][1];
}

// ── 族居点：洪水前的每一支都有来源、带路人、动身年份和落脚地 ──────────
// 落点 = from→loc 的 smoothstep 插值；未到 born 年不存在，人口只在落脚后才长。
const CLANS = new Map();
for (const c of [...PRE_FLOOD_CLANS, ...POST_FLOOD_CLANS]) CLANS.set(c.id, c);

function clanPosition(c, am) {
  const dur = c.migrateYears || 0;
  if (!c.from || dur <= 0 || am >= c.born + dur) return c.loc;
  const t = clamp((am - c.born) / dur, 0, 1);
  const e = t * t * (3 - 2 * t);
  return [c.from[0] + (c.loc[0] - c.from[0]) * e, c.from[1] + (c.loc[1] - c.from[1]) * e];
}

// 一人一点在族内的小偏移：不叠在族长身上，也不跑出这一步的半径。
function clanPersonLoc(c, id, am) {
  const base = clanPosition(c, am);
  if (c.founder === id) return base;
  const ang = hashShade(id) * Math.PI * 2;
  const rad = 0.5 + hashShade(id + '#') * 0.7;
  const cosLat = Math.max(0.3, Math.cos(base[1] * Math.PI / 180));
  return [base[0] + (Math.cos(ang) * rad) / cosLat, base[1] + Math.sin(ang) * rad * 0.8];
}

// 七十族从示拿出发到锚点的迁移时长：按距离估算，25–220 年，等级 ○。
const MIGRATION = new Map();
for (const n of NATIONS) {
  if (n.migrateYears === 0) { MIGRATION.set(n.id, 0); continue; }
  const { dist } = geoDelta(n.from, n.loc);
  MIGRATION.set(n.id, n.migrateYears ?? clamp(Math.round(dist * 1.6), 25, 220));
}

function nationPosition(n, am) {
  const dur = MIGRATION.get(n.id) || 0;
  if (dur === 0 || am >= n.born + dur) return n.loc;
  const t = clamp((am - n.born) / dur, 0, 1);
  const e = t * t * (3 - 2 * t); // smoothstep：起步与落脚都慢
  return [n.from[0] + (n.loc[0] - n.from[0]) * e, n.from[1] + (n.loc[1] - n.from[1]) * e];
}

export function eraOf(am) {
  if (am < 130) return { id: 'creation', name: '创造之初', labelMode: 'person' };
  if (am < AM_FLOOD) return { id: 'antediluvian', name: '洪水前的世代', labelMode: 'person' };
  if (am < AM_BABEL) return { id: 'flood', name: '洪水与重启', labelMode: 'person' };
  if (am < 1948) return { id: 'nations', name: '列国分散', labelMode: 'nation' };
  if (am < 3761) return { id: 'patriarchs', name: '列祖与以色列', labelMode: 'nation' };
  if (am < 3794) return { id: 'secondtemple', name: '第二圣殿时期', labelMode: 'nation' };
  return { id: 'church', name: '福音直到地极', labelMode: 'nation' };
}

// 时代化名称：同一块土地在不同朝代叫不同的名字（炎黄子孙→夏→商→…→中国）。
function eraName(g, am) {
  if (!g.eraNames) return g.name;
  let name = g.name;
  for (const [start, n] of g.eraNames) {
    if (am >= start) name = n; else break;
  }
  return name;
}

// 每个群体在 am 时刻的权重系数（含淡入淡出），0 表示不参与分配。
function weightFactor(g, am) {
  if (g.kind === 'person') return 0; // 人物固定一点，不参与人口分配
  let f = 1;
  if (g.born != null) f *= ramp(am, g.born, g.rampIn ?? 0);
  if (g.died != null) f *= 1 - ramp(am, g.died, g.rampOut ?? 0);
  return f;
}

// 历史区域人口插值：从锚点序列计算 am 时刻的人口（绝对值，百万）
function regionPopAt(region, am) {
  const anchors = region.anchors;
  if (am <= anchors[0][0]) return anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    if (am <= anchors[i][0]) {
      const t = (am - anchors[i - 1][0]) / (anchors[i][0] - anchors[i - 1][0]);
      return logLerp(anchors[i - 1][1], anchors[i][1], t);
    }
  }
  return anchors[anchors.length - 1][1];
}

// 七十族时代（AM 1757–3761）近东+欧洲的历史人口目标（百万）
// 用于缩放 nation weights，使其总和匹配历史估计
const NATION_MASS_ANCHORS = [
  [1757, 0.06], [1948, 1.3], [2448, 9.5], [3000, 28], [3761, 75], [4081, 80],
];

function nationMassTarget(am) {
  if (am <= NATION_MASS_ANCHORS[0][0]) return NATION_MASS_ANCHORS[0][1];
  for (let i = 1; i < NATION_MASS_ANCHORS.length; i++) {
    if (am <= NATION_MASS_ANCHORS[i][0]) {
      const t = (am - NATION_MASS_ANCHORS[i - 1][0]) / (NATION_MASS_ANCHORS[i][0] - NATION_MASS_ANCHORS[i - 1][0]);
      return logLerp(NATION_MASS_ANCHORS[i - 1][1], NATION_MASS_ANCHORS[i][1], t);
    }
  }
  return NATION_MASS_ANCHORS[NATION_MASS_ANCHORS.length - 1][1];
}

const NATION_RAMP_IN = 90;
const NATION_RAMP_OUT_START = 3761;
const NATION_RAMP_OUT_DUR = 320;
const MODERN_RAMP_START = 5500;
const MODERN_RAMP_DUR = 287;
const REGION_RAMP_OUT_START = 5500;
const REGION_RAMP_OUT_DUR = 287;
const POOL_RAMP_OUT_DUR = 90;

function collect(am) {
  const out = [];

  for (const p of PEOPLE) {
    if (am < p.born || (p.died != null && am >= p.died)) continue;
    const paleo = am < AM_FLOOD && p.born < AM_FLOOD;
    // 亚当/夏娃/该隐一行走在自己的轨迹上（出伊甸、往挪得）；其余人物跟着所属族居点。
    const paleoTrail = paleo && PATHS[p.id] && PATHS[p.id][0][0] < AM_FLOOD;
    const clan = CLANS.get(paleo ? (CLAN_OF[p.id] || 'cl-home') : CLAN_OF_AFTER_FLOOD[p.id]);
    const loc = paleoTrail ? pathPosition(p.id, am, p.loc)
      : clan ? clanPersonLoc(clan, p.id, am)
      : pathPosition(p.id, am, p.loc);
    out.push({
      ...p, kind: 'person', pop: 1, weight: 0, paleoFixed: paleo,
      clan: clan ? clan.id : null, clanName: clan ? clan.name : null,
      loc,
      color: p.faithful ? BRANCHES.faithful.color : BRANCHES[p.branch].color,
      labelMode: 'person', priority: p.faithful ? 100 : 60,
    });
  }

  const pushClan = (list, extra) => {
    for (const g of list) {
      const f = weightFactor({ ...g, ...extra }, am);
      if (f <= 0) continue;
      const dur = g.migrateYears || 0;
      out.push({
        ...g, ...extra, kind: 'clan', weight: (g.w || 1) * f,
        loc: clanPosition(g, am), home: g.loc,
        color: BRANCHES[g.branch].color, labelMode: 'clan',
        priority: 34 + (g.w || 1), faithShare: g.faithShare ?? 0,
        migrating: am >= g.born && am < g.born + dur,
      });
    }
  };

  if (am < AM_FLOOD) {
    pushClan(PRE_FLOOD_CLANS, { rampIn: 70, paleoFixed: true });
  } else if (am < AM_BABEL + POOL_RAMP_OUT_DUR) {
    pushClan(POST_FLOOD_CLANS, { rampIn: 20, died: AM_BABEL, rampOut: POOL_RAMP_OUT_DUR });
  }

  // 七十族时代：nation weights 缩放以匹配历史近东+欧洲人口
  if (am >= AM_BABEL) {
    const nationTarget = nationMassTarget(am); // 百万
    const nationWeightSum = NATIONS.reduce((s, n) => s + n.w, 0);
    const nationScale = nationWeightSum > 0 ? nationTarget / nationWeightSum : 0;

    for (const n of NATIONS) {
      const f = weightFactor({ ...n, rampIn: NATION_RAMP_IN }, am)
        * (1 - ramp(am, NATION_RAMP_OUT_START, NATION_RAMP_OUT_DUR));
      if (f <= 0) continue;
      out.push({
        ...n, kind: 'nation', name: eraName(n, am), baseName: n.name,
        weight: n.w * nationScale * f, loc: nationPosition(n, am), home: n.loc,
        color: shadeColor(BRANCHES[n.branch].color, n.branch, n.id), labelMode: 'nation', priority: 40 + n.w,
        migrating: am < n.born + (MIGRATION.get(n.id) || 0),
      });
    }
  }

  // 历史区域人口（AM 1757–5787）：填充七十族之外的世界人口，名称随朝代更替。
  // 锚点是绝对人数，权重统一换算成「百万」，与 nation / modern 同单位，
  // 否则区域权重比民族大六个数量级，巴别一分散就瞬间铺满全球。
  // 区域一直存续到近代，AM 5500 后才与现代民族交叉淡入淡出，保证隋唐宋元明清等朝代名可见。
  if (am >= AM_BABEL && am < 5788) {
    for (const r of HIST_REGIONS) {
      const pop = regionPopAt(r, am); // 人数
      const f = ramp(am, r.born, 200) * (1 - ramp(am, REGION_RAMP_OUT_START, REGION_RAMP_OUT_DUR));
      if (f <= 0 || pop <= 0) continue;
      out.push({
        ...r, kind: 'region', name: eraName(r, am), baseName: r.name,
        weight: (pop / 1e6) * f, color: BRANCHES[r.branch].color,
        labelMode: 'nation', priority: 35, faithShare: r.faithShare || 0,
      });
    }
  }

  for (const g of COVENANT_GROUPS) {
    const f = weightFactor({ ...g, rampIn: 12, rampOut: 12 }, am);
    if (f <= 0) continue;
    // wEnd：从 w 线性长到 wEnd（如以色列人在埃及从七十人长到百万口）。
    const w = g.wEnd != null
      ? g.w + (g.wEnd - g.w) * ramp(am, g.born, (g.died ?? g.born + 1) - g.born)
      : g.w;
    out.push({ ...g, weight: w * f, color: BRANCHES.faithful.color, labelMode: 'nation', priority: 90 });
  }

  for (const g of CHURCHES) {
    const f = weightFactor({ ...g, rampIn: 25, rampOut: 40 }, am);
    if (f <= 0) continue;
    out.push({ ...g, weight: g.w * f, color: BRANCHES.faithful.color, labelMode: 'nation', priority: 95 });
  }

  // 现代民族：国家级别 + 省级粒度。AM 5500 后才淡入，与历史区域交叉过渡。
  if (am >= MODERN_RAMP_START) {
    const f = ramp(am, MODERN_RAMP_START, MODERN_RAMP_DUR);
    if (f > 0) {
      // 构建 admin1 索引：countryId → [admin1 groups]
      const admin1ByCountry = new Map();
      for (const a of ADMIN1_ALL) {
        if (!admin1ByCountry.has(a.countryId)) admin1ByCountry.set(a.countryId, []);
        admin1ByCountry.get(a.countryId).push(a);
      }

      for (const g of MODERN_PEOPLES) {
        // 如果该国家有省级替代，跳过国家级别
        if (g.replacedBy && admin1ByCountry.has(g.id)) {
          // 推送省级数据
          for (const a of admin1ByCountry.get(g.id)) {
            out.push({
              ...a, weight: a.w * f, color: shadeColor(BRANCHES[a.branch].color, a.branch, a.id), labelMode: 'nation',
              priority: 30 + a.w * 0.1, faithShare: a.faithShare || 0,
              countryName: g.countryName || g.name,
            });
          }
        } else {
          // 推送国家级别
          out.push({
            ...g, weight: g.w * f, color: shadeColor(BRANCHES[g.branch].color, g.branch, g.id), labelMode: 'nation',
            priority: 35 + g.w * 0.1, faithShare: g.faithShare || 0,
          });
        }
      }
    }
  }

  return out;
}

// 点值取 1/2/5 × 10^n，让图例上的「一点 = N 人」始终是好读的数字。
function niceDotValue(raw) {
  if (raw <= 1) return 1;
  const exp = Math.floor(Math.log10(raw));
  const base = Math.pow(10, exp);
  const m = raw / base;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * base;
}

export function simulate(am, opts = {}) {
  const floodPeak = opts.floodPeak ?? 1e8;
  const dotBudget = opts.dotBudget ?? 9000;
  const total = worldPopulation(am, floodPeak);
  const groups = collect(am);

  const persons = groups.filter((g) => g.kind === 'person');
  const pools = groups.filter((g) => g.kind !== 'person');
  const weightSum = pools.reduce((s, g) => s + g.weight, 0);
  const distributable = Math.max(0, total - persons.length);

  for (const g of pools) {
    g.pop = weightSum > 0 ? (g.weight / weightSum) * distributable : 0;
  }

  let dotValue = niceDotValue(Math.max(1, total / dotBudget));
  let need = persons.length + pools.reduce((s, g) => s + Math.round(g.pop / dotValue), 0);
  // 抬高点值直到落进预算，避免后期八百万点把手机画死。
  let guard = 0;
  while (need > dotBudget && guard++ < 12) {
    dotValue = niceDotValue(dotValue * 2.2);
    need = persons.length + pools.reduce((s, g) => s + Math.round(g.pop / dotValue), 0);
  }

  for (const g of pools) {
    g.dots = Math.max(g.pop > 0 ? 1 : 0, Math.round(g.pop / dotValue));
    // 有信徒就至少留一个红点，否则小地方（如台湾）的红会被取整抹掉。
    g.faithDots = g.faithShare > 0 && g.dots > 0 ? Math.max(1, Math.round(g.dots * g.faithShare)) : 0;
  }
  for (const g of persons) { g.dots = 1; g.faithDots = g.faithful ? 1 : 0; }

  const activeMigrations = MIGRA_ROUTES.filter((r) => am >= r.start && am < r.start + r.dur).length;
  const faithTotal = pools.reduce((s, g) => s + g.pop * (g.faithShare || 0), 0)
    + persons.reduce((s, g) => s + (g.faithful ? 1 : 0), 0);

  return {
    am, total, dotValue, groups, persons, pools,
    era: eraOf(am),
    visibleDots: need,
    floodPeak,
    activeMigrations,
    faithTotal,
  };
}

export function formatPop(n) {
  if (n < 1) return '0';
  if (n < 1e4) return String(Math.round(n));
  if (n < 1e8) return `${(n / 1e4).toFixed(n < 1e6 ? 1 : 0)} 万`;
  return `${(n / 1e8).toFixed(n < 1e9 ? 2 : 1)} 亿`;
}

export function formatExact(n) {
  return Math.round(n || 0).toLocaleString('en-US');
}

export function formatDotValue(v) {
  if (v < 1e4) return `${v} 人`;
  if (v < 1e8) return `${v / 1e4} 万人`;
  return `${v / 1e8} 亿人`;
}