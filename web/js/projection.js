// Robinson 投影：经典 atlas 椭圆轮廓，比等距圆柱更像古卷地图。
// 表值来自 Arthur Robinson 1963 原始投影表（每 5° 一档）。
const TABLE = [
  [1.0000, 0.0000], [0.9986, 0.0620], [0.9954, 0.1240], [0.9900, 0.1860],
  [0.9822, 0.2480], [0.9730, 0.3100], [0.9600, 0.3720], [0.9427, 0.4340],
  [0.9216, 0.4958], [0.8962, 0.5571], [0.8679, 0.6176], [0.8350, 0.6769],
  [0.7986, 0.7346], [0.7597, 0.7903], [0.7186, 0.8435], [0.6732, 0.8936],
  [0.6213, 0.9394], [0.5722, 0.9761], [0.5322, 1.0000],
];

const KX = 0.8487;
const KY = 1.3523;
const D2R = Math.PI / 180;

export const WORLD = {
  minX: -KX * Math.PI,
  maxX: KX * Math.PI,
  minY: -KY,
  maxY: KY,
};

function interp(lat) {
  const a = Math.min(90, Math.abs(lat));
  const i = Math.min(17, Math.floor(a / 5));
  const f = (a - i * 5) / 5;
  return [
    TABLE[i][0] + (TABLE[i + 1][0] - TABLE[i][0]) * f,
    TABLE[i][1] + (TABLE[i + 1][1] - TABLE[i][1]) * f,
  ];
}

export function project(lon, lat) {
  const [plen, pdfe] = interp(lat);
  return [KX * plen * lon * D2R, -KY * pdfe * (lat < 0 ? -1 : 1)];
}

export function unproject(x, y) {
  const pdfeTarget = Math.abs(y) / KY;
  if (pdfeTarget > 1) return [0, y < 0 ? 90 : -90];
  let i = 0;
  while (i < 17 && TABLE[i + 1][1] < pdfeTarget) i++;
  const span = TABLE[i + 1][1] - TABLE[i][1];
  const f = span === 0 ? 0 : (pdfeTarget - TABLE[i][1]) / span;
  const lat = (i * 5 + f * 5) * (y > 0 ? -1 : 1);
  const plen = TABLE[i][0] + (TABLE[i + 1][0] - TABLE[i][0]) * f;
  const lon = plen === 0 ? 0 : x / (KX * plen * D2R);
  return [Math.max(-180, Math.min(180, lon)), lat];
}

// 两点间球面方位角与距离（度），用于迁移弧线方向与时长估算。
export function geoDelta(from, to) {
  const dLon = to[0] - from[0];
  const dLat = to[1] - from[1];
  return { dLon, dLat, dist: Math.hypot(dLon * Math.cos(((from[1] + to[1]) / 2) * D2R), dLat) };
}