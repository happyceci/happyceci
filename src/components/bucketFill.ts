// The drawing sheet has a transparent canvas over white paper. Flood only the
// connected matching region, never jump across an outline.
export type FillResult = "filled" | "open" | "unchanged";
export function bucketFill(image: ImageData, x: number, y: number, color: string): FillResult {
  const { width, height, data } = image;
  if (x < 0 || y < 0 || x >= width || y >= height || !/^#[0-9a-f]{6}$/i.test(color)) return "unchanged";
  const start = Math.floor(y) * width + Math.floor(x);
  const value = Number.parseInt(color.slice(1), 16);
  const r = value >> 16, g = (value >> 8) & 255, b = value & 255;
  const i = start * 4;
  const [sr, sg, sb, sa] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
  if (sa === 255 && sr === r && sg === g && sb === b) return "unchanged";
  const paper = sa <= 24;
  const count = width * height;
  const visited = new Uint8Array(count);
  const queue = new Int32Array(count);
  let tail = 0;
  function add(pixel: number) {
    if (visited[pixel]) return;
    const p = pixel * 4;
    const match = paper ? data[p + 3] <= 24
      : Math.abs(data[p + 3] - sa) <= 24
        && Math.abs(data[p] - sr) <= 20
        && Math.abs(data[p + 1] - sg) <= 20
        && Math.abs(data[p + 2] - sb) <= 20;
    if (!match) return;
    visited[pixel] = 1;
    queue[tail++] = pixel;
  }
  add(start);
  for (let head = 0; head < tail; head++) {
    const p = queue[head], px = p % width, py = Math.floor(p / width);
    // Blank paper outside a closed shape should stay transparent for saved pets.
    // Reject an open outline before changing any pixels.
    if (paper && (px === 0 || px === width - 1 || py === 0 || py === height - 1)) return "open";
    if (px > 0) add(p - 1);
    if (px < width - 1) add(p + 1);
    if (py > 0) add(p - width);
    if (py < height - 1) add(p + width);
  }
  // Blend fill behind the immediately adjacent antialiased edge. This preserves
  // the existing outline and removes white seams inside transparent shapes.
  if (paper) {
    function blendEdge(pixel: number) {
      if (visited[pixel]) return;
      const p = pixel * 4, alpha = data[p + 3] / 255;
      if (alpha <= 24 / 255 || alpha >= 1) return;
      data[p] = Math.round(data[p] * alpha + r * (1 - alpha));
      data[p + 1] = Math.round(data[p + 1] * alpha + g * (1 - alpha));
      data[p + 2] = Math.round(data[p + 2] * alpha + b * (1 - alpha));
      data[p + 3] = 255;
    }
    for (let head = 0; head < tail; head++) {
      const p = queue[head], px = p % width, py = Math.floor(p / width);
      if (px > 0) blendEdge(p - 1);
      if (px < width - 1) blendEdge(p + 1);
      if (py > 0) blendEdge(p - width);
      if (py < height - 1) blendEdge(p + width);
    }
  }
  for (let head = 0; head < tail; head++) {
    const p = queue[head] * 4;
    data[p] = r; data[p + 1] = g; data[p + 2] = b; data[p + 3] = 255;
  }
  return tail > 0 ? "filled" : "unchanged";
}
