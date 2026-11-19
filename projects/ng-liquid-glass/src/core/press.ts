import { createSpring } from './spring';

/** How a press feels: how far the element grows, and the springs it presses and releases on. */
export interface PressFeel {
  /** Growth in px along the element's longer side. */
  grow: number;
  /** Spring `[stiffness, damping]` while held. */
  press: readonly [number, number];
  /** Spring `[stiffness, damping]` on release. */
  release: readonly [number, number];
}

export interface PressFeels {
  pointer: PressFeel;
  touch: PressFeel;
}

/** glisse's original feel. */
export const GLISSE_PRESS: PressFeels = {
  pointer: { grow: 6, press: [417.6, 29.2], release: [230, 23.7] },
  touch: { grow: 15, press: [515, 27.3], release: [250, 11.8] },
};

type Quad = [number, number, number, number];

/**
 * Makes `el` swell under the pointer and lean toward a drag, as iOS 26's
 * glass does, by springing its `scale` and `translate`. While pressed it
 * carries `data-pressed`, and `--lg-x`/`--lg-y` follow the pointer.
 * Returns a function that detaches it.
 */
export function attachPress(el: HTMLElement, feels: PressFeels = GLISSE_PRESS): () => void {
  const value: Quad = [1, 1, 0, 0];
  const paint = () => {
    el.style.scale = `${value[0]} ${value[1]}`;
    el.style.translate = `${value[2]}px ${value[3]}px`;
  };
  const springs = value.map((initial, i) =>
    createSpring(initial, feels.pointer.release[0], feels.pointer.release[1], (next) => {
      value[i] = next;
      paint();
    }),
  );
  let pointer: { id: number; x: number; y: number; box: DOMRect; feel: PressFeel } | null = null;

  const target = (next: Quad, [stiffness, damping]: readonly [number, number]) => {
    springs.forEach((spring, i) => {
      spring.tune(stiffness, damping);
      spring.set(next[i] ?? 0);
    });
  };

  const track = (event: PointerEvent) => {
    if (!pointer) return;
    const { box, feel } = pointer;
    el.style.setProperty('--lg-x', `${((event.clientX - box.left) / box.width) * 100}%`);
    el.style.setProperty('--lg-y', `${((event.clientY - box.top) / box.height) * 100}%`);
    const { width, height } = box;
    const base = 1 + feel.grow / Math.max(width, height);
    const aspect = width / height;
    const dx = (event.clientX - pointer.x) / aspect;
    const dy = event.clientY - pointer.y;
    const length = Math.hypot(dx, dy);
    if (!length) return target([base, base, 0, 0], feel.press);
    const nx = dx / length;
    const ny = dy / length;
    const rubber = 1 - 1 / (1 + length / height / (5 * aspect));
    const stretch = 1 + (6 / height) * rubber * Math.abs(Math.abs(nx) - Math.abs(ny));
    const horizontal = Math.abs(nx) > Math.abs(ny);
    target(
      [
        base * (horizontal ? stretch : 1 / stretch),
        base * (horizontal ? 1 / stretch : stretch),
        nx * 8 * rubber,
        ny * 8 * rubber,
      ],
      feel.press,
    );
  };

  const move = (event: PointerEvent) => {
    if (event.pointerId === pointer?.id) track(event);
  };

  const end = (event?: PointerEvent) => {
    if (event && event.pointerId !== pointer?.id) return;
    const feel = pointer?.feel ?? feels.pointer;
    pointer = null;
    delete el.dataset['pressed'];
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    target([1, 1, 0, 0], feel.release);
  };

  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || pointer || el.matches(':disabled')) return;
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      box: el.getBoundingClientRect(),
      feel: event.pointerType === 'mouse' ? feels.pointer : feels.touch,
    };
    el.dataset['pressed'] = '';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    track(event);
  };

  const reset = () => end();
  el.addEventListener('pointerdown', down);
  window.addEventListener('blur', reset);

  return () => {
    end();
    springs.forEach((spring) => spring.stop());
    el.removeEventListener('pointerdown', down);
    window.removeEventListener('blur', reset);
    el.style.removeProperty('scale');
    el.style.removeProperty('translate');
  };
}
