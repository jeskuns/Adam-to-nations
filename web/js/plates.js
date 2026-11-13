// 板块漂移层：灾变板块论示意（○ 模型推测）
// 洪水前（AM ≤ 1656）大陆聚集，洪水后快速分离至现代位置

import { project } from './projection.js';
import { AM_FLOOD, AM_BABEL, EDEN_LOC } from './data.js';

// 板块定义：paleo 为洪水前板块质心的推测位置
export const PLATES = {
  na: { id: 'na', name: '北美板块', paleo: [-25, 22] },
  sa: { id: 'sa', name: '南美板块', paleo: [-8, -22] },
  af: { id: 'af', name: '非洲板块', paleo: [22, -2] },
  eu: { id: 'eu', name: '欧亚板块', paleo: [50, 38] },
  in: { id: 'in', name: '印度板块', paleo: [62, -28] },
  au: { id: 'au', name: '澳洲板块', paleo: [100, -48] },
  an: { id: 'an', name: '南极板块', paleo: [70, -62] },
  ar: { id: 'ar', name: '阿拉伯板块', paleo: [33, 8] },
};

// 根据经纬度判断所属板块（简化规则，基于现代板块构造）
export function plateOfLonLat(lon, lat) {
  // 南极洲
  if (lat < -60) return 'an';
  // 澳大利亚、新西兰、太平洋岛屿
  if (lon > 110 && lat < -10) return 'au';
  if (lon > 140 && lat < 0) return 'au';
  // 印度次大陆
  if (lon > 68 && lon < 90 && lat > 8 && lat < 37) return 'in';
  if (lon > 78 && lon < 89 && lat > 26 && lat < 29) return 'in'; // 尼泊尔/不丹
  // 阿拉伯半岛
  if (lon > 34 && lon < 60 && lat > 12 && lat < 33) {
    if (lon < 46 && lat < 23) return 'ar'; // 也门
    if (lon > 44 && lon < 56 && lat > 16 && lat < 32) return 'ar';
  }
  // 南美洲
  if (lon < -30 && lat < 13) return 'sa';
  if (lon < -60 && lat > -60 && lat < 15) return 'sa';
  // 北美洲（含格陵兰）
  if (lon < -30 && lat >= 13) return 'na';
  if (lon > -75 && lon < -10 && lat > 60) return 'na'; // 格陵兰
  // 非洲（排除阿拉伯）
  if (lon > -20 && lon < 52 && lat > -36 && lat < 38) {
    if (lon > 34 && lon < 44 && lat > 28) return 'ar'; // 叙利亚/伊拉克部分
    return 'af';
  }
  // 其余归欧亚
  return 'eu';
}

// 计算板块漂移偏移量（世界坐标单位）
// 返回 [dx, dy] 表示从现代位置到洪水前位置的偏移
export function computePlateDelta(plateId) {
  const plate = PLATES[plateId];
  if (!plate) return [0, 0];
  // 简化：假设板块质心在现代位置附近，计算 paleo 与现代的投影差
  // 现代质心近似（按板块）
  const modernCentroids = {
    na: [-100, 45],
    sa: [-60, -15],
    af: [20, 5],
    eu: [60, 50],
    in: [78, 22],
    au: [134, -25],
    an: [0, -82],
    ar: [45, 23],
  };
  const modern = modernCentroids[plateId] || [0, 0];
  const [px, py] = project(plate.paleo[0], plate.paleo[1]);
  const [mx, my] = project(modern[0], modern[1]);
  return [px - mx, py - my];
}

// 漂移因子：am 时刻的漂移程度（0 = 现代位置，1 = 洪水前聚集）
export function driftFactor(am) {
  if (am <= AM_FLOOD) return 1;
  if (am >= AM_BABEL) return 0;
  // 洪水到巴别之间平滑过渡（101 年）
  const t = (am - AM_FLOOD) / (AM_BABEL - AM_FLOOD);
  const smooth = t * t * (3 - 2 * t); // smoothstep
  return 1 - smooth;
}

// 预计算所有板块的偏移量
export const PLATE_DELTAS = {};
for (const id of Object.keys(PLATES)) {
  PLATE_DELTAS[id] = computePlateDelta(id);
}

// 洪水前所有内容都画在「超大陆坐标系」里：直接用原始投影坐标，不做板块平移，
// 并以 SUPERCONTINENT_COORDS 栅格化的陆域掩膜校验落点，保证点不会落到海里。
// 伊甸园是园子本身；亚当夏娃被逐后在园外（东侧）生养众多，该隐再往东迁到挪得。
export const EDEN = { lon: EDEN_LOC[0], lat: EDEN_LOC[1], name: '伊甸园' };
export const PALEO_HOME = [50, 24]; // 伊甸园外·亚当夏娃繁衍之地（创3:23-24）
export const PALEO_NOD = [78, 20];  // 挪得·该隐东迁之地（创4:16）

// 超大陆多边形：洪水前大陆聚集为一块（○ 模型推测）。
// 顺时针简单闭合曲线（不自交），覆盖 populate 区域 lon 30–95 / lat 10–44 并留足海岸余量。
export const SUPERCONTINENT_COORDS = [
  [-10, 52], [5, 58], [25, 62], [50, 63], [75, 60], [95, 54], [110, 46],
  [120, 36], [124, 24], [120, 12], [112, 2], [100, -8],
  [88, -16], [74, -22], [60, -26], [45, -30], [30, -34], [15, -38],
  [0, -36], [-10, -30], [-16, -18], [-18, -4], [-16, 10], [-12, 24],
  [-14, 38], [-10, 52],
];
