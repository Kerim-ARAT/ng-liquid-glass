import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { prefersReducedMotion } from '../core/spring';
import { LgGlass } from '../directives/glass';
import type { LgOption } from './option';

const DRAG = 6;
/** How long a tapped pill stays lifted while it travels, in ms. */
const HOP = 420;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

interface Press {
  id: number;
  x: number;
  /** Where the pill was when the press began, in options. */
  from: number;
  width: number;
  moved: boolean;
}

/**
 * A glass track of equal-width options with a pill that slides to the chosen
 * one. As in iOS 26, pressing lifts the pill into a half-clear lens under the
 * pointer, and dragging carries it across the options; it lands on the
 * nearest one. Arrow keys, Home and End move the choice.
 *
 * Give options an `icon` (SVG path data in a 24 by 24 box) for a tab bar:
 * icon above label. Size it with `--lg-segment-height` and
 * `--lg-segment-padding`, and colour the chosen option with
 * `--lg-segment-selected`.
 *
 * ```html
 * <lg-segment [options]="views" [(value)]="view" aria-label="View" />
 * ```
 */
@Component({
  selector: 'lg-segment',
  imports: [LgGlass],
  template: `
    <div
      #track
      lgGlass
      class="lg-segment"
      [lgGlassBend]="bend()"
      role="radiogroup"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-disabled]="disabled() || null"
      [attr.data-held]="held() ? '' : null"
      [attr.data-dragging]="moving() ? '' : null"
      [style.--lg-count]="options().length"
      [style.--lg-pos]="position()"
      (pointerdown)="down($event)"
      (pointermove)="move($event)"
      (pointerup)="up($event)"
      (pointercancel)="cancel()"
      (pointerleave)="leave($event)"
    >
      <span class="lg-segment-pill" aria-hidden="true" [hidden]="index() < 0 && drag() === null"></span>
      @for (option of options(); track option.value; let i = $index) {
        <button
          type="button"
          role="radio"
          class="lg-segment-option"
          [attr.aria-checked]="i === index()"
          [attr.data-current]="i === current() ? '' : null"
          [tabIndex]="i === tabStop() ? 0 : -1"
          [disabled]="disabled() || option.disabled"
          (click)="pick(i)"
          (keydown)="key($event, i)"
        >
          @if (option.icon) {
            <svg class="lg-segment-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path [attr.d]="option.icon" />
            </svg>
          }
          <span>{{ option.label }}</span>
        </button>
      }
    </div>
  `,
  host: { class: 'lg-segment-host', '[attr.aria-label]': 'null', '[attr.aria-labelledby]': 'null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgSegment<T = string> {
  readonly options = input<readonly LgOption<T>[]>([]);
  readonly value = model<T>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Whether the track's edge bends the backdrop; see `lgGlassBend`. */
  readonly bend = input(true, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  protected readonly index = computed(() => this.options().findIndex((option) => Object.is(option.value, this.value())));
  protected readonly tabStop = computed(() => {
    const index = this.index();
    return index >= 0 ? index : this.options().findIndex((option) => !option.disabled);
  });
  /** The pill's position, in options, while it is held. */
  protected readonly drag = signal<number | null>(null);
  /** Whether the held pill has started to follow the pointer. */
  protected readonly moving = signal(false);
  /** Lifted while a tapped or keyed choice travels. */
  private readonly hopping = signal(false);
  protected readonly held = computed(() => this.drag() !== null || this.hopping());
  protected readonly position = computed(() => this.drag() ?? Math.max(0, this.index()));
  /** The option under the pill, which takes the chosen colour while it moves. */
  protected readonly current = computed(() => {
    const drag = this.drag();
    return drag === null ? this.index() : Math.round(drag);
  });

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private press?: Press;
  private swallowClick = false;
  private hopTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.hopTimer));
  }

  protected down(event: PointerEvent): void {
    if (this.disabled() || !event.isPrimary || event.button !== 0) return;
    this.swallowClick = false;
    const width = this.buttons()[0]?.getBoundingClientRect().width ?? 0;
    if (!width) return;
    const at = this.at(event.clientX);
    if (at < 0 || this.options()[at]?.disabled) return;
    // The pill lifts where it is pressed: on itself, or under the pointer.
    this.press = { id: event.pointerId, x: event.clientX, from: at, width, moved: false };
    this.drag.set(at);
  }

  protected move(event: PointerEvent): void {
    const press = this.press;
    if (!press || event.pointerId !== press.id) return;
    const dx = event.clientX - press.x;
    if (!press.moved) {
      if (Math.abs(dx) < DRAG) return;
      press.moved = true;
      this.moving.set(true);
      this.track().nativeElement.setPointerCapture(event.pointerId);
    }
    this.drag.set(clamp(press.from + dx / press.width, 0, this.options().length - 1));
  }

  protected up(event: PointerEvent): void {
    const press = this.press;
    if (!press || event.pointerId !== press.id) return;
    const target = Math.round(this.drag() ?? press.from);
    this.release();
    // A press that didn't move is a click, which picks the option itself.
    if (!press.moved) return;
    this.pick(target, false);
    this.swallowClick = true;
    setTimeout(() => (this.swallowClick = false));
  }

  protected cancel(): void {
    this.release();
  }

  /** A press that leaves before it drags lets the pill fall back. */
  protected leave(event: PointerEvent): void {
    if (this.press?.id === event.pointerId && !this.press.moved) this.release();
  }

  private release(): void {
    this.press = undefined;
    this.drag.set(null);
    this.moving.set(false);
  }

  /** Chooses an option. A tap or a key lifts the pill for the trip, like a drop of glass. */
  protected pick(index: number, hop = true): void {
    if (this.swallowClick) return;
    const option = this.options()[index];
    if (!option || option.disabled || this.disabled()) return;
    if (hop && !Object.is(option.value, this.value())) this.hop();
    this.value.set(option.value);
  }

  private hop(): void {
    if (prefersReducedMotion()) return;
    clearTimeout(this.hopTimer);
    this.hopping.set(true);
    this.hopTimer = setTimeout(() => this.hopping.set(false), HOP);
  }

  protected key(event: KeyboardEvent, from: number): void {
    const options = this.options();
    const enabled = options.flatMap((option, i) => (option.disabled ? [] : [i]));
    if (!enabled.length) return;
    const at = enabled.indexOf(from);
    let target: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        target = enabled[(at + 1) % enabled.length];
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        target = enabled[(at - 1 + enabled.length) % enabled.length];
        break;
      case 'Home':
        target = enabled[0];
        break;
      case 'End':
        target = enabled[enabled.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    this.pick(target);
    this.buttons()[target]?.focus();
  }

  private buttons(): HTMLElement[] {
    return Array.from(this.track().nativeElement.querySelectorAll<HTMLElement>('.lg-segment-option'));
  }

  /** The option under `x`. */
  private at(x: number): number {
    const first = this.buttons()[0]?.getBoundingClientRect();
    if (!first) return -1;
    return clamp(Math.floor((x - first.left) / first.width), 0, this.options().length - 1);
  }
}
