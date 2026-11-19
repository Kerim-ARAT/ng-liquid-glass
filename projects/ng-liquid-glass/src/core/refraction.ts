import { clamp, createLens, fitBackdropLens, type Lens, type LensOptions } from './lens';
import { paintRim } from './rim';
import { container, svg } from './svg';

/** The lens every glass surface bends its backdrop with. */
export const GLASS: LensOptions = {
  strength: 0.45,
  strengthProperty: '--lg-glass-bend',
  dispersion: 0.4,
  dispersionProperty: '--lg-glass-dispersion',
  depth: 0.25,
  dome: 0.5,
  splay: 1,
  relative: true,
  paintsLight: true,
};

export interface Fitting {
  /** Fits again, once the first fit has happened. */
  refit(): void;
  stop(): void;
}

const repaints = new Set<() => void>();
let unwatch: (() => void) | undefined;

/** Calls `repaint` whenever `data-theme` changes anywhere or the system scheme flips. */
export function onThemeChange(repaint: () => void): () => void {
  repaints.add(repaint);
  if (!unwatch) {
    const run = () => repaints.forEach((each) => each());
    const observer = new MutationObserver(run);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'], subtree: true });
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener?.('change', run);
    unwatch = () => {
      observer.disconnect();
      scheme.removeEventListener?.('change', run);
    };
  }
  return () => {
    repaints.delete(repaint);
    if (repaints.size) return;
    unwatch?.();
    unwatch = undefined;
  };
}

function whenIdle(callback: () => void): () => void {
  if ('requestIdleCallback' in window) {
    const handle = requestIdleCallback(callback, { timeout: 500 });
    return () => cancelIdleCallback(handle);
  }
  const handle = setTimeout(callback, 50);
  return () => clearTimeout(handle);
}

/**
 * Runs `fit` when the element is idle after each resize, the first time
 * included. On stop, removes the inline `properties` fitting set.
 */
export function refitting(element: HTMLElement, fit: () => void, properties: readonly string[]): Fitting {
  let cancel: (() => void) | undefined;
  let fitted = false;
  const observer = new ResizeObserver(() => {
    cancel?.();
    cancel = whenIdle(() => {
      fitted = true;
      fit();
    });
  });
  observer.observe(element);
  return {
    refit: () => {
      if (fitted) fit();
    },
    stop: () => {
      cancel?.();
      observer.disconnect();
      for (const name of properties) element.style.removeProperty(name);
    },
  };
}

/** Only Chromium applies SVG filters to the live backdrop. */
export const refractsBackdrop = () => /Chrom(?:e|ium)\//.test(navigator.userAgent);

/**
 * Content marked with this attribute is bent with a copy-following lens on
 * every frame. It works in every browser but keeps a requestAnimationFrame
 * loop running, so ng-liquid-glass's own components never use it.
 */
export const BACKDROP_MARK = 'data-glisse-backdrop';

function visibleBox(element: Element): DOMRect {
  let { left, top, right, bottom } = element.getBoundingClientRect();
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (!/hidden|clip|auto|scroll/.test(`${style.overflow} ${style.overflowX} ${style.overflowY}`)) continue;
    const clip = node.getBoundingClientRect();
    left = Math.max(left, clip.left);
    top = Math.max(top, clip.top);
    right = Math.min(right, clip.right);
    bottom = Math.min(bottom, clip.bottom);
  }
  return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
}

/** The marked content behind the glass: the closest one whose visible part it overlaps. */
export function findBackdrop(element: HTMLElement): HTMLElement | null {
  const box = element.getBoundingClientRect();
  const behind = (candidate: HTMLElement) => {
    if (candidate.contains(element) || element.contains(candidate)) return false;
    const other = visibleBox(candidate);
    return other.left < box.right && other.right > box.left && other.top < box.bottom && other.bottom > box.top;
  };
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    const found = [...node.querySelectorAll<HTMLElement>(`[${BACKDROP_MARK}]`)].find(behind);
    if (found) return found;
  }
  return null;
}

const followed = new Map<HTMLElement, Set<Lens>>();
let following = 0;

function follow(): void {
  for (const lenses of followed.values()) lenses.values().next().value?.update();
  following = followed.size ? requestAnimationFrame(follow) : 0;
}

/** Bends `source`, a marked backdrop, under the element, following it every frame. */
export function bend(element: HTMLElement, source: HTMLElement): Fitting {
  const lens = createLens(element, source, GLASS);
  let started = false;
  const fitting = refitting(
    element,
    () => {
      paintRim(element);
      if (started) return lens.refit();
      started = true;
      lens.setActive(true);
      let lenses = followed.get(source);
      if (!lenses) followed.set(source, (lenses = new Set()));
      lenses.add(lens);
      following ||= requestAnimationFrame(follow);
    },
    ['--lg-rim'],
  );
  return {
    refit: fitting.refit,
    stop: () => {
      fitting.stop();
      const lenses = followed.get(source);
      lenses?.delete(lens);
      if (lenses && !lenses.size) followed.delete(source);
      lens.destroy();
    },
  };
}

const SELECTION_PROPERTIES = ['--lg-filter', '--lg-rim', '--lg-rim-bright'];

/**
 * Bends what's behind the element. Content marked `data-glisse-backdrop`
 * behind it is filtered, in every browser, with the glass's lens placed
 * where the glass stands. Over anything else, Chromium filters the live
 * backdrop with the same lens, and other browsers keep the frost and the lit
 * rim. `selection` is a lifted selection lens; with `bendsBackdrop` false it
 * only takes its rims.
 *
 * The glass reads its settings (--lg-glass-bend, --lg-glass-dispersion,
 * --lg-rim-shine) when it fits and on each `refit()`.
 */
export function refract(element: HTMLElement, selection = false, bendsBackdrop = true): Fitting {
  if (selection) {
    const fitting = refitting(
      element,
      () => fitSelection(element, bendsBackdrop && refractsBackdrop()),
      bendsBackdrop ? SELECTION_PROPERTIES : SELECTION_PROPERTIES.filter((name) => name !== '--lg-filter'),
    );
    return fitting;
  }
  const source = bendsBackdrop ? findBackdrop(element) : null;
  const fitting = source
    ? bend(element, source)
    : refitting(
        element,
        () => {
          paintRim(element);
          if (bendsBackdrop && refractsBackdrop()) fitBackdropLens(element, GLASS);
        },
        ['--lg-filter', '--lg-rim'],
      );
  const stopWatching = onThemeChange(() => paintRim(element));
  return {
    refit: fitting.refit,
    stop: () => {
      stopWatching();
      fitting.stop();
      element.removeAttribute('data-rim');
    },
  };
}

const selections = new Map<string, { filter: string; rim: string; brightRim: string }>();

/** Displacement through a squircle-edged slab of glass, sampled from rim to `bezel`. */
function profile(bezel: number, thickness: number): { samples: Float32Array; maximum: number } {
  const samples = new Float32Array(128);
  let maximum = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = Math.max(0.001, i / (samples.length - 1));
    const surface = (1 - (1 - t) ** 4) ** 0.25;
    const incident = Math.atan((1 - t) ** 3 / surface ** 3);
    const refracted = Math.asin(Math.sin(incident) / 1.5);
    samples[i] = Math.tan(incident - refracted) * (thickness + surface * bezel);
    maximum = Math.max(maximum, samples[i]!);
  }
  return { samples, maximum };
}

function selectionMaps(width: number, height: number, radius: number) {
  const density = Math.min(devicePixelRatio || 1, 2);
  const bezel = clamp(Math.min(width, height) * 0.12, 4, 10);
  const { samples, maximum } = profile(bezel, clamp(Math.min(width, height) * 0.2, 8, 24));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil(height * density);
  const context = canvas.getContext('2d')!;
  const field = context.createImageData(canvas.width, canvas.height);
  const shine = context.createImageData(canvas.width, canvas.height);
  const bright = context.createImageData(canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) {
      const px = ((x + 0.5) * width) / canvas.width - width / 2;
      const py = ((y + 0.5) * height) / canvas.height - height / 2;
      const qx = Math.abs(px) - (width / 2 - radius);
      const qy = Math.abs(py) - (height / 2 - radius);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const length = Math.hypot(ox, oy);
      const inset = radius - (length + Math.min(Math.max(qx, qy), 0));
      const nx = length > 0 ? (ox / length) * Math.sign(px) : qx > qy ? Math.sign(px) : 0;
      const ny = length > 0 ? (oy / length) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
      let shift = 0;
      if (inset >= 0 && inset < bezel) {
        const sample = (inset / bezel) * (samples.length - 1);
        const lower = Math.floor(sample);
        const a = samples[lower]!;
        shift = a + (samples[Math.min(lower + 1, samples.length - 1)]! - a) * (sample - lower);
      }
      const i = (y * canvas.width + x) * 4;
      field.data[i] = Math.round(127.5 + ((nx * shift) / maximum) * 127.5);
      field.data[i + 1] = Math.round(127.5 + ((ny * shift) / maximum) * 127.5);
      field.data[i + 2] = 128;
      field.data[i + 3] = 255;
      const light = -(nx + ny) * Math.SQRT1_2;
      const glint = Math.max(light, 0) ** 3;
      const reflected = Math.max(-light, 0) ** 3;
      shine.data[i] = shine.data[i + 1] = shine.data[i + 2] = 255;
      let alpha = 0;
      if (inset >= 0) {
        const bands = [0.18, 0.42, 0.66].map((centre) => Math.exp(-(((inset - centre) / 0.22) ** 2)));
        const peak = Math.max(...bands);
        alpha = peak * (0.06 + 0.8 * glint + 0.35 * reflected) * 0.85;
        for (let channel = 0; channel < 3; channel++)
          shine.data[i + channel] = Math.round(255 * (0.65 + 0.35 * (peak ? bands[channel]! / peak : 0)));
        const wide = [0.4, 0.5, 0.6].map((centre) => Math.exp(-(((inset - centre) / 0.4) ** 2)));
        const top = Math.max(...wide);
        for (let channel = 0; channel < 3; channel++)
          bright.data[i + channel] = Math.round(255 * (0.85 + 0.15 * (top ? wide[channel]! / top : 0)));
        bright.data[i + 3] = Math.round(clamp(top * (0.55 + 0.3 * glint + 0.15 * reflected), 0, 1) * 255);
      }
      shine.data[i + 3] = Math.round(clamp(alpha, 0, 1) * 255);
    }
  context.putImageData(field, 0, 0);
  const displacement = canvas.toDataURL();
  context.putImageData(shine, 0, 0);
  const highlight = canvas.toDataURL();
  context.putImageData(bright, 0, 0);
  return { displacement, highlight, brightHighlight: canvas.toDataURL(), scale: maximum * 2 };
}

function selectionLens(width: number, height: number, radius: number) {
  const key = [width, height, radius].join('-');
  const cached = selections.get(key);
  if (cached) return cached;
  const { displacement, highlight, brightHighlight, scale } = selectionMaps(width, height, radius);
  const id = `lg-selection-${selections.size}`;
  const box = { x: 0, y: 0, width, height };
  const filter = svg('filter', {
    id,
    ...box,
    filterUnits: 'userSpaceOnUse',
    primitiveUnits: 'userSpaceOnUse',
    'color-interpolation-filters': 'sRGB',
  });
  filter.append(svg('feImage', { href: displacement, ...box, preserveAspectRatio: 'none', result: 'field' }));
  for (const [name, factor, values] of [
    ['r', 1.035, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'],
    ['g', 1, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'],
    ['b', 0.965, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0'],
  ] as const)
    filter.append(
      svg('feDisplacementMap', {
        in: 'SourceGraphic',
        in2: 'field',
        scale: scale * factor,
        xChannelSelector: 'R',
        yChannelSelector: 'G',
        result: `${name}-ray`,
      }),
      svg('feColorMatrix', { in: `${name}-ray`, type: 'matrix', values, result: name }),
    );
  filter.append(
    svg('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k2: 1, k3: 1, result: 'rg' }),
    svg('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k2: 1, k3: 1 }),
  );
  container().append(filter);
  const result = { filter: `url("#${id}")`, rim: `url("${highlight}")`, brightRim: `url("${brightHighlight}")` };
  selections.set(key, result);
  return result;
}

/** Fits a lifted selection lens: its rims, and with `filtered` its backdrop bend. */
export function fitSelection(element: HTMLElement, filtered: boolean): void {
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  if (!width || !height) return;
  const corner = getComputedStyle(element).borderTopLeftRadius;
  const { filter, rim, brightRim } = selectionLens(
    width,
    height,
    Math.min(
      width / 2,
      height / 2,
      corner.endsWith('%') ? (Math.min(width, height) * parseFloat(corner)) / 100 : parseFloat(corner),
    ),
  );
  if (filtered) element.style.setProperty('--lg-filter', filter);
  element.style.setProperty('--lg-rim', rim);
  element.style.setProperty('--lg-rim-bright', brightRim);
}
