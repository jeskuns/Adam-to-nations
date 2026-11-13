// 洪水前数据自检：族址是否落在超大陆内、族与人物是否成对、人口与信徒比例、点径分布。
// 用法：node tools/preflood-check.mjs
function makeCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get(_, k) {
      if (k === 'createRadialGradient' || k === 'createLinearGradient' || k === 'createPattern') return () => grad;
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(1440 * 720 * 4) });
      if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
      if (k === 'measureText') return () => ({ width: 40 });
      if (k === 'canvas') return { width: 800, height: 600 };
      return () => {};
    },
    set() { return true; },
  });
}
globalThis.document = {
  createElement: (tag) => (tag === 'canvas'
    ? { width: 0, height: 0, style: {}, getContext: () => makeCtx() }
    : { style: {}, appendChild() {}, addEventListener() {} }),
};
globalThis.Path2D = class {
  moveTo() {} lineTo() {} closePath() {} arc() {} quadraticCurveTo() {} rect() {}
};

const fs = await import('node:fs/promises');
const { simulate, PATHS } = await import('../web/js/model.js');
const data = await import('../web/js/data.js');
const { PRE_FLOOD_CLANS, POST_FLOOD_CLANS, CLAN_OF, PEOPLE, AM_FLOOD } = data;
const { SUPERCONTINENT_COORDS } = await import('../web/js/plates.js');

// Node 里 canvas 掩膜取不到像素，改用经纬度的点在多边形内判定。
function inSuper(lon, lat) {
  const rings = SUPERCONTINENT_COORDS;
  let inside = false;
  for (let i = 0, j = rings.length - 1; i < rings.length; j = i++) {
    const [xi, yi] = rings[i], [xj, yj] = rings[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const num = (n) => Math.round(n).toLocaleString('en-US');
const ALL = [...PRE_FLOOD_CLANS, ...POST_FLOOD_CLANS];

console.log('── 族址落点（超大陆经纬判定）──');
let bad = 0;
for (const c of PRE_FLOOD_CLANS) {
  const seat = inSuper(c.loc[0], c.loc[1]);
  const src = c.from ? inSuper(c.from[0], c.from[1]) : true;
  if (!seat || !src) {
    bad++;
    console.log(`  ✗ ${c.id} ${c.name} 族址=${seat} 来源=${src} ${JSON.stringify(c.loc)} ← ${JSON.stringify(c.from)}`);
  }
  let edge = 0;
  for (const [dx, dy] of [[c.spread, 0], [-c.spread, 0], [0, c.spread * 0.7], [0, -c.spread * 0.7]]) {
    if (!inSuper(c.loc[0] + dx, c.loc[1] + dy)) edge++;
  }
  if (edge) console.log(`  ~ ${c.name} 有 ${edge}/4 个边缘点越海（半径 ${c.spread}°）`);
}
console.log(`  洪前 ${PRE_FLOOD_CLANS.length} 族，洪后 ${POST_FLOOD_CLANS.length} 营，族址/来源越海 ${bad}`);

const ids = new Set(ALL.map((c) => c.id));
const founders = ALL.filter((c) => c.founder).map((c) => c.founder);
const ghostFounder = founders.filter((f) => !PEOPLE.some((p) => p.id === f));
console.log(`\n── 带路人 ${founders.length} 位，PEOPLE 里查无此人：${ghostFounder.join(', ') || '无'} ──`);

const prePersons = PEOPLE.filter((p) => p.born < AM_FLOOD);
const noClan = prePersons.filter((p) => !CLAN_OF[p.id]);
console.log(`洪水前人物 ${prePersons.length} 位，未归族 ${noClan.length}：${noClan.map((p) => p.id).join(', ') || '无'}`);
const badClanRef = Object.entries(CLAN_OF).filter(([, v]) => !ids.has(v));
console.log(`归族指向不存在的族：${badClanRef.map(([k, v]) => `${k}→${v}`).join(', ') || '无'}`);
const trailPaleo = Object.keys(PATHS).filter((id) => {
  const p = PEOPLE.find((x) => x.id === id);
  return p && p.born < AM_FLOOD && PATHS[id][0][0] < AM_FLOOD;
});
console.log(`洪前仍走 PATHS 轨迹（其余靠族位）：${trailPaleo.join(', ')}`);

for (const am of [50, 200, 400, 700, 1000, 1300, 1550, 1650, 1700]) {
  const sim = simulate(am, { floodPeak: 1e8, dotBudget: 9000 });
  const clans = sim.groups.filter((g) => g.kind === 'clan');
  const persons = sim.groups.filter((g) => g.kind === 'person');
  const faith = clans.reduce((s, g) => s + g.pop * (g.faithShare || 0), 0)
    + persons.filter((p) => p.faithful).length;
  const lons = clans.map((g) => g.loc[0]);
  const lats = clans.map((g) => g.loc[1]);
  console.log(`\nAM ${am}｜人口 ${num(sim.total)}｜信 ${num(faith)} (${((faith / Math.max(1, sim.total)) * 100).toFixed(1)}%)`
    + `｜点 ${sim.visibleDots}｜族 ${clans.length}｜在世人物 ${persons.length}｜一点 ${num(sim.dotValue)} 人`);
  if (clans.length) console.log(`   族址跨度 经 ${Math.min(...lons).toFixed(1)}–${Math.max(...lons).toFixed(1)} 纬 ${Math.min(...lats).toFixed(1)}–${Math.max(...lats).toFixed(1)}`);
  for (const g of [...clans].sort((x, y) => y.dots - x.dots)) {
    console.log(`   ${g.name.padEnd(14, ' ')} ${String(g.dots).padStart(5)}点 ×${g.spread}° ${g.migrating ? '在路上' : '已落脚'}`
      + ` (${g.loc[0].toFixed(1)},${g.loc[1].toFixed(1)}) 信徒${((g.faithShare || 0) * 100).toFixed(0)}% 源出${g.fromName || '-'}`);
  }
  if (am < 1700) console.log('   人物：' + persons.map((p) => `${p.name}(${p.loc[0].toFixed(0)},${p.loc[1].toFixed(0)})`).join(' '));
}
