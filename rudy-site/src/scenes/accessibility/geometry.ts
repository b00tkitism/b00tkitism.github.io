/**
 * هندسه صحنه دسترسی — مسیرها در دستگاه مختصات «محور/عمود» تعریف
 * و برای چیدمان افقی (دسکتاپ) یا عمودی (موبایل) نگاشت می‌شوند.
 */
export interface StageGeo {
  vw: number;
  vh: number;
  cx: number;
  cy: number;
  L: number; // distance from centre to device edge
  L2: number;
  L3: number;
  vEnd: number;
  vMid: number;
  horizontal: boolean;
  bowScale: number;
  dev: { w: number; h: number };
}

export const desktopGeo: StageGeo = { vw: 1600, vh: 900, cx: 800, cy: 470, L: 515, L2: 330, L3: 110, vEnd: 34, vMid: 175, horizontal: true, bowScale: 0.42, dev: { w: 150, h: 290 } };
export const mobileGeo: StageGeo = { vw: 900, vh: 1600, cx: 450, cy: 800, L: 430, L2: 290, L3: 110, vEnd: 40, vMid: 230, horizontal: false, bowScale: 0.62, dev: { w: 200, h: 290 } };

const map = (g: StageGeo, a: number, b: number): [number, number] =>
  g.horizontal ? [g.cx + a, g.cy + b] : [g.cx + b, g.cy - a];

const pt = (g: StageGeo, a: number, b: number) => map(g, a, b).map((n) => n.toFixed(1)).join(" ");

export function routePath(g: StageGeo, side: -1 | 0 | 1): string {
  if (side === 0) return `M${pt(g, g.L, 0)} L${pt(g, -g.L, 0)}`;
  const e = g.vEnd * side;
  const m = g.vMid * side;
  const k = (g.L2 - g.L3) * 0.55;
  return [
    `M${pt(g, g.L, e)}`,
    `L${pt(g, g.L2, e)}`,
    `C${pt(g, g.L2 - k, e)} ${pt(g, g.L3 + k, m)} ${pt(g, g.L3, m)}`,
    `L${pt(g, -g.L3, m)}`,
    `C${pt(g, -g.L3 - k, m)} ${pt(g, -g.L2 + k, e)} ${pt(g, -g.L2, e)}`,
    `L${pt(g, -g.L, e)}`,
  ].join(" ");
}

export function nodes(g: StageGeo): [number, number][] {
  const out: [number, number][] = [];
  for (const s of [-1, 1]) {
    out.push(map(g, g.L2, g.vEnd * s), map(g, -g.L2, g.vEnd * s), map(g, g.L3, g.vMid * s), map(g, -g.L3, g.vMid * s));
  }
  return out;
}

/** device centre for end A (+1) or B (-1) */
export function device(g: StageGeo, end: 1 | -1) {
  const reach = g.horizontal ? g.dev.w / 2 : g.dev.h / 2;
  const [x, y] = map(g, end * (g.L + reach), 0);
  return { x, y, w: g.dev.w, h: g.dev.h };
}

export function labelPos(g: StageGeo, side: 1 | -1): [number, number] {
  return g.horizontal ? map(g, 0, g.vMid * side + (side < 0 ? -26 : 46)) : map(g, 0, g.vMid * side);
}
