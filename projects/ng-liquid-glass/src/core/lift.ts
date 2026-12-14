import type { Lens } from './lens';
import { createSpring } from './spring';

/**
 * The lift of a held thumb, shared by the switch and the slider. The spring
 * is underdamped, so the thumb swells past its size and settles like a drop
 * of water, and squashes a little when let go.
 */
const STIFFNESS = 600;
const DAMPING = 22;

/** How much of the thumb's white face is left while it is held: half glass. */
export const HELD_FACE = 0.5;

export interface Lift {
  /** Lifts the thumb into a lens, or lets it fall back. */
  raise(held: boolean): void;
  paint(): void;
  stop(): void;
}

/**
 * Springs a thumb's lift between 0 and 1 and calls `paint` with the raw
 * value, which overshoots both ends. The lens turns on when the thumb is
 * held and off only once it has fallen back, so the bounce never flickers it.
 */
export function createLift(lens: Pick<Lens, 'setActive'>, paint: (value: number) => void): Lift {
  let held = false;
  let active = false;
  const spring = createSpring(0, STIFFNESS, DAMPING, (value) => {
    if (held && !active) lens.setActive((active = true));
    else if (!held && active && value < 0.01) lens.setActive((active = false));
    paint(value);
  });
  return {
    raise(next) {
      held = next;
      spring.set(next ? 1 : 0);
    },
    paint: () => spring.paint(),
    stop: () => spring.stop(),
  };
}
