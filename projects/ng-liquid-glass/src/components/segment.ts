import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { LgGlass } from '../directives/glass';
import type { LgOption } from './option';

const DRAG = 6;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

interface Press {
  id: number;
  x: number;
  from: number;
  onPill: boolean;
  width: number;
  moved: boolean;
}

/**
 * A glass track of equal-width options with a pill that slides to the chosen
 * one. Drag the pill to scrub; arrow keys, Home and End move the choice.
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
      role="radiogroup"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-disabled]="disabled() || null"
      [attr.data-dragging]="drag() === null ? null : ''"
      [style.--lg-count]="options().length"
      [style.--lg-pos]="position()"
      (pointerdown)="down($event)"
      (pointermove)="move($event)"
      (pointerup)="up($event)"
      (pointercancel)="cancel()"
    >
      <span class="lg-segment-pill" aria-hidden="true" [hidden]="index() < 0 && drag() === null"></span>
      @for (option of options(); track option.value; let i = $index) {
        <button
          type="button"
          role="radio"
          class="lg-segment-option"
          [attr.aria-checked]="i === index()"
          [tabIndex]="i === tabStop() ? 0 : -1"
          [disabled]="disabled() || option.disabled"
          (click)="pick(i)"
          (keydown)="key($event, i)"
        >
          {{ option.label }}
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
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  protected readonly index = computed(() => this.options().findIndex((option) => Object.is(option.value, this.value())));
  protected readonly tabStop = computed(() => {
    const index = this.index();
    return index >= 0 ? index : this.options().findIndex((option) => !option.disabled);
  });
  /** The pill's position, in options, while it is dragged. */
  protected readonly drag = signal<number | null>(null);
  protected readonly position = computed(() => this.drag() ?? Math.max(0, this.index()));

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private press?: Press;
  private swallowClick = false;

  protected down(event: PointerEvent): void {
    if (this.disabled() || !event.isPrimary || event.button !== 0) return;
    this.swallowClick = false;
    const width = this.buttons()[0]?.getBoundingClientRect().width ?? 0;
    if (!width) return;
    const at = this.at(event.clientX);
    this.press = { id: event.pointerId, x: event.clientX, from: at, onPill: at === this.index(), width, moved: false };
  }

  protected move(event: PointerEvent): void {
    const press = this.press;
    if (!press || event.pointerId !== press.id) return;
    const dx = event.clientX - press.x;
    if (!press.moved) {
      if (Math.abs(dx) < DRAG) return;
      press.moved = true;
      this.track().nativeElement.setPointerCapture(event.pointerId);
    }
    if (press.onPill) this.drag.set(clamp(press.from + dx / press.width, 0, this.options().length - 1));
  }

  protected up(event: PointerEvent): void {
    const press = this.press;
    if (!press || event.pointerId !== press.id) return;
    this.press = undefined;
    if (!press.moved) return;
    const target = press.onPill ? Math.round(this.drag() ?? press.from) : this.at(event.clientX);
    this.drag.set(null);
    this.pick(target);
    this.swallowClick = true;
    setTimeout(() => (this.swallowClick = false));
  }

  protected cancel(): void {
    this.press = undefined;
    this.drag.set(null);
  }

  protected pick(index: number): void {
    if (this.swallowClick) return;
    const option = this.options()[index];
    if (!option || option.disabled || this.disabled()) return;
    this.value.set(option.value);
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
