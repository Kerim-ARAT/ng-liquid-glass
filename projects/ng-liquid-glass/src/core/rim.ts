import { clamp, distance, shapeOf, type Shape } from './lens';

const RIM_WIDTH = 1.22;
const EDGE_WIDTH = 0.5;

type Rgba = [number, number, number, number];

/** The rim's light, white, over its edge line, at `density` pixels to the px. */
function rimMap(
  { width, height, radius }: Shape,
  shine: number,
  density: number,
  edge: Rgba = [0, 0, 0, 0],
): { columns: number; rows: number; data: Uint8ClampedArray } {
  const columns = Math.max(1, Math.round(width * density));
  const rows = Math.max(1, Math.round(height * density));
  const data = new Uint8ClampedArray(columns * rows * 4);
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const corner = clamp(radius, 0, Math.min(halfWidth, halfHeight));
  const half = 0.5 / density;
  for (let row = 0; row < rows; row++)
    for (let column = 0; column < columns; column++) {
      const x = ((column + 0.5) / columns) * width - halfWidth;
      const y = ((row + 0.5) / rows) * height - halfHeight;
      const depth = -distance(x, y, halfWidth, halfHeight, corner);
      if (depth < -half || depth > 2 * RIM_WIDTH) continue;
      const qx = Math.abs(x) - halfWidth + corner;
      const qy = Math.abs(y) - halfHeight + corner;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const length = Math.hypot(qx, qy);
        nx = (Math.sign(x) * qx) / length;
        ny = (Math.sign(y) * qy) / length;
      } else if (qx > qy) nx = Math.sign(x);
      else ny = Math.sign(y);
      const facing = Math.abs(nx + ny);
      const along = Math.max(0, depth) / (RIM_WIDTH * Math.sqrt(Math.max(1, facing)));
      const cover = clamp((depth + half) * density, 0, 1);
      const lined = clamp((Math.min(EDGE_WIDTH, depth + half) - Math.max(0, depth - half)) * density, 0, 1);
      const light = along < 1 ? shine * Math.min(1, facing) ** 1.5 * (1 - along ** 1.5) * cover : 0;
      const line = edge[3] * lined * (1 - light);
      const alpha = light + line;
      if (alpha <= 0) continue;
      const i = (row * columns + column) * 4;
      for (let channel = 0; channel < 3; channel++)
        data[i + channel] = Math.round((255 * light + edge[channel]! * line) / alpha);
      data[i + 3] = Math.round(255 * alpha);
    }
  return { columns, rows, data };
}

function parseColour(context: CanvasRenderingContext2D, colour: string): Rgba {
  context.fillStyle = '#0000';
  context.fillStyle = colour;
  const value = String(context.fillStyle);
  if (value.startsWith('#')) {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16));
    return [r, g, b, 1];
  }
  const [r = 0, g = 0, b = 0, a = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b, a];
}

const rims = new Map<string, string>();
let palette: CanvasRenderingContext2D | null | undefined;

/**
 * Paints the element's lit rim and edge line into `--lg-rim`, from its
 * `--lg-rim-shine` and `--lg-edge`, and marks it `data-rim`.
 */
export function paintRim(element: HTMLElement): void {
  const style = getComputedStyle(element);
  const shape = shapeOf(element, style);
  palette ??= document.createElement('canvas').getContext('2d');
  if (!shape || !palette) return;
  const tuned = parseFloat(style.getPropertyValue('--lg-rim-shine'));
  const shine = Number.isFinite(tuned) ? clamp(tuned, 0, 1) : 0.13;
  const edge = parseColour(palette, style.getPropertyValue('--lg-edge').trim() || 'transparent');
  const density = Math.min(devicePixelRatio || 1, 3);
  const key = [shape.width, shape.height, shape.radius, shine, edge, density].join('|');
  let url = rims.get(key);
  if (!url) {
    const { columns, rows, data } = rimMap(shape, shine, density, edge);
    const canvas = document.createElement('canvas');
    canvas.width = columns;
    canvas.height = rows;
    const context = canvas.getContext('2d');
    if (!context) return;
    const image = context.createImageData(columns, rows);
    image.data.set(data);
    context.putImageData(image, 0, 0);
    url = `url("${canvas.toDataURL()}")`;
    rims.set(key, url);
  }
  element.style.setProperty('--lg-rim', url);
  element.setAttribute('data-rim', '');
}
