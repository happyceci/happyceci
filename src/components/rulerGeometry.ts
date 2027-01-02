// All measurements use the same coordinates as the drawing canvas.
export type Point = { x: number; y: number };
export type PlacedRuler = { center: Point; angle: number };
export type RulerEdge = { ruler: PlacedRuler; side: -1 | 1; offset: number };
export const rulerLength = 540;
export const rulerThickness = 66;
const half = rulerLength / 2;
const thick = rulerThickness / 2;
const limit = (x: number, low: number, high: number) => Math.max(low, Math.min(high, x));

export function fitRuler(center: Point, angle: number, width = 1000, height = 700): PlacedRuler {
  const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle));
  const dx = half * c + thick * s + 5;
  const dy = half * s + thick * c + 5;
  return { center: { x: limit(center.x, dx, width - dx), y: limit(center.y, dy, height - dy) }, angle };
}
function local(ruler: PlacedRuler, point: Point) {
  const x = point.x - ruler.center.x, y = point.y - ruler.center.y;
  const c = Math.cos(ruler.angle), s = Math.sin(ruler.angle);
  return { along: x * c + y * s, across: -x * s + y * c };
}
export function nearbyEdge(ruler: PlacedRuler, point: Point, strokeWidth = 5): RulerEdge | null {
  const { along, across } = local(ruler, point);
  if (Math.abs(along) > half + 24 || Math.abs(Math.abs(across) - thick) > 32) return null;
  return { ruler, side: across < 0 ? -1 : 1, offset: thick + strokeWidth / 2 + 1 };
}
export function alongEdge(edge: RulerEdge, point: Point): Point {
  const { ruler, side, offset } = edge;
  const t = limit(local(ruler, point).along, -half, half);
  const c = Math.cos(ruler.angle), s = Math.sin(ruler.angle);
  return { x: ruler.center.x + t * c - side * offset * s, y: ruler.center.y + t * s + side * offset * c };
}
