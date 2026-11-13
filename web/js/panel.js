import { BRANCHES, TIERS, PEOPLE, EXTRA_NAMES, formatYear } from './data.js';
import { formatPop, formatDotValue, formatExact } from './model.js';

const KIND_LABEL = {
  person: '人物 · 一人一点',
  clan: '族居 · 一族一地',
  nation: '民族 · 创10',
  region: '历史区域',
  church: '信徒群体',
  modern: '现代民族',
  admin1: '省级行政区',
  city: '现代城市 · 都会区',
};

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function row(dt, dd) {
  const a = el('dt', null, dt);
  const b = el('dd');
  if (typeof dd === 'string') b.textContent = dd;
  else b.appendChild(dd);
  return [a, b];
}

export function renderPanel(body, g, sim) {
  body.textContent = '';
  const tier = TIERS[g.tier] || TIERS.model;
  const branch = BRANCHES[g.branch] || BRANCHES.adam;
  const isRed = g.faithful || g.branch === 'faithful';

  const kicker = el('div', 'p-kicker');
  kicker.appendChild(el('span', 'p-kind', KIND_LABEL[g.kind] || '群体'));
  const t = el('span', 'p-tier');
  const mark = el('b', null, tier.mark);
  mark.style.color = tier.color;
  t.append(mark, el('span', null, tier.label));
  t.style.color = tier.color;
  t.title = tier.note;
  kicker.appendChild(t);
  body.appendChild(kicker);

  body.appendChild(el('h2', 'p-title', g.name));
  if (g.en) body.appendChild(el('div', 'p-en', g.en));

  const dl = el('dl', 'p-grid');

  const identity = el('span');
  if (g.kind !== 'city') {
    const dot = el('i');
    dot.style.cssText = `display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:${isRed ? BRANCHES.faithful.color : branch.color}`;
    identity.append(dot, document.createTextNode(isRed ? `${BRANCHES.faithful.name} · ${BRANCHES.faithful.sub}` : `${branch.name} · ${branch.sub}`));
    dl.append(...row('身份', identity));
  }

  if (g.kind === 'person') {
    const life = el('span');
    const strong = el('strong', null, `AM ${g.born}`);
    life.append(strong, document.createTextNode(g.died != null ? ` – ${g.died}` : ' – '));
    dl.append(...row('在世', life));
    dl.append(...row('公元', `${formatYear(g.born)}${g.died != null ? ' – ' + formatYear(g.died) : ''}`));
    if (g.died != null) dl.append(...row('享年', `${g.died - g.born} 岁`));
    if (g.clanName) {
      const cell = el('span');
      cell.append(document.createTextNode(g.clanName), el('span', 'p-exact', ' · 一族一地'));
      dl.append(...row('归属族居', cell));
    }
  } else if (g.kind === 'city') {
    dl.append(...row('所属', g.country));
    const cell = el('dd');
    cell.append(el('strong', null, formatPop(g.pop)));
    cell.append(el('span', 'p-exact', ` ${formatExact(g.pop)} 人`));
    dl.append(...row('都会区人口', cell));
    const seed = el('dd');
    seed.append(el('strong', null, `${Math.round(g.faithShare * 100)}%`));
    seed.append(el('span', 'p-exact', ` ${formatExact(g.pop * g.faithShare)} 人`));
    dl.append(...row('亚伯拉罕的后裔', seed));
    dl.append(...row('口径', '约 2020 年都会区（○ 注记，不计入世界人口合计）'));
  } else {
    dl.append(...row(g.kind === 'clan' ? '动身' : '出现', `AM ${g.born} · ${formatYear(g.born)}`));
    if (g.kind === 'clan') {
      dl.append(...row('源出', g.fromName || '—'));
      if (g.founder) dl.append(...row('带路人', jumpChip(g.founder)));
      const dur = g.migrateYears || 0;
      dl.append(...row('落脚', dur
        ? `AM ${g.born + dur} · ${formatYear(g.born + dur)}（走了 ${dur} 年）`
        : '就在原地'));
      dl.append(...row(g.migrating ? '此刻' : '定居', g.migrating
        ? '还在路上——点跟着这一族一起移动'
        : `已落脚 ${Math.max(0, Math.round(sim.am - g.born - dur))} 年，人丁在此兴旺`));
    }
    if (g.died != null) dl.append(...row('消退', `AM ${g.died} · ${formatYear(g.died)}`));
    const popCell = el('dd');
    popCell.append(el('strong', null, formatPop(g.pop)));
    if ((g.pop || 0) >= 1000) popCell.append(el('span', 'p-exact', ` ${formatExact(g.pop)} 人`));
    dl.append(...row('人口估计', popCell));
    if (g.kind === 'admin1') {
      const seed = el('dd');
      seed.append(el('strong', null, `${Math.round((g.faithShare || 0) * 100)}%`));
      seed.append(el('span', 'p-exact', ` ${formatExact((g.pop || 0) * (g.faithShare || 0))} 人`));
      dl.append(...row('亚伯拉罕的后裔', seed));
    }
    dl.append(...row('点数', `${g.dots} 点（一点 = ${formatDotValue(sim.dotValue)}）`));
    if (g.baseName && g.baseName !== g.name) dl.append(...row('本名', g.baseName));
  }

  if (g.modern) dl.append(...row('传统对应', g.modern));
  if (g.inherits) {
    const src = sim.groups.find((x) => x.id === g.inherits);
    dl.append(...row('源出', src ? `${src.name}（创10）` : g.inherits));
  }
  if (g.countryName) dl.append(...row('所属国家', g.countryName));
  if (g.spread) dl.append(...row('分布半径', `约 ${g.spread}°（○ 推测）`));
  body.appendChild(dl);

  if (!isRed && (g.faithShare || 0) > 0) {
    body.appendChild(el('div', 'p-rule'));
    const pct = Math.round((g.faithShare || 0) * 100);
    const cap = el('div', null, `其中信上帝的人约 ${pct}% · ${formatExact((g.pop || 0) * (g.faithShare || 0))} 人`);
    cap.style.cssText = 'font-size:11px;color:#ADA088;letter-spacing:.5px';
    body.appendChild(cap);
    const bar = el('div', 'p-bar');
    const red = el('i');
    red.style.cssText = `width:${pct}%;background:${BRANCHES.faithful.color}`;
    const rest = el('i');
    rest.style.cssText = `width:${100 - pct}%;background:${branch.color}`;
    bar.append(red, rest);
    body.appendChild(bar);
    const legendNote = el('p', 'p-note', '红色部分即「以信为本」的亚伯拉罕子孙（加3:7），散居在本族之中。比例为 ○ 模型推测。');
    legendNote.style.marginTop = '7px';
    body.appendChild(legendNote);
  }

  if (g.kind === 'person') renderGenealogy(body, g);

  if (g.ref) {
    const ref = el('div', 'p-ref');
    ref.appendChild(el('span', null, g.ref));
    body.appendChild(ref);
  }
  if (g.note) body.appendChild(el('p', 'p-note', g.note));

  body.appendChild(el('div', 'p-rule'));
  const foot = el('p', 'p-note', `${tier.mark} ${tier.label}：${tier.note}。坐标与人口数字若无特别标注，均为本图模型假设。`);
  foot.style.cssText = 'font-size:10.5px;color:#8D836D;line-height:1.6';
  body.appendChild(foot);
}

// ── 谱系：父母、子女、上溯到亚当 ─────────────────────────────────
function personById(id) { return PEOPLE.find((p) => p.id === id); }
function personName(id) {
  const p = personById(id);
  return p ? p.name : (EXTRA_NAMES[id] || id);
}

function jumpChip(id, cls) {
  const b = el('button', 'g-chip' + (cls ? ' ' + cls : ''), personName(id));
  b.type = 'button';
  if (personById(id)) {
    b.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('jump-person', { detail: { id } }));
    });
  } else {
    b.disabled = true;
    b.title = '圣经未记其生平，仅存其名';
  }
  return b;
}

function renderGenealogy(body, g) {
  const father = g.parent, mother = g.mother;
  const children = PEOPLE.filter((p) => p.parent === g.id || p.mother === g.id);
  if (!father && !mother && !children.length) return;

  body.appendChild(el('div', 'p-rule'));
  body.appendChild(el('div', 'g-head', '谱系 · 点击名字跳转'));

  const grid = el('div', 'g-grid');
  if (father) {
    grid.appendChild(el('span', 'g-label', '父'));
    const cell = el('span', 'g-cell'); cell.appendChild(jumpChip(father)); grid.appendChild(cell);
  }
  if (mother) {
    grid.appendChild(el('span', 'g-label', '母'));
    const cell = el('span', 'g-cell'); cell.appendChild(jumpChip(mother)); grid.appendChild(cell);
  }
  if (children.length) {
    grid.appendChild(el('span', 'g-label', '子女'));
    const cell = el('span', 'g-cell');
    for (const c of children) cell.appendChild(jumpChip(c.id, c.faithful ? 'red' : ''));
    grid.appendChild(cell);
  }
  body.appendChild(grid);

  // 上溯父系直到亚当——「从一个人繁衍出全世界」的可视化证据链。
  const chain = [];
  let cur = g, guard = 0;
  while (cur && cur.parent && guard++ < 40) {
    chain.push(cur.parent);
    cur = personById(cur.parent);
  }
  if (chain.length) {
    const line = el('div', 'g-chain');
    line.appendChild(el('span', 'g-label', '上溯'));
    const flow = el('span', 'g-flow');
    const seq = [...chain].reverse();
    seq.forEach((id, i) => {
      if (i) flow.appendChild(el('span', 'g-arrow', '→'));
      flow.appendChild(jumpChip(id, personById(id)?.faithful ? 'red' : ''));
    });
    flow.appendChild(el('span', 'g-arrow', '→'));
    flow.appendChild(el('span', 'g-self', g.name));
    line.appendChild(flow);
    body.appendChild(line);
  }
}