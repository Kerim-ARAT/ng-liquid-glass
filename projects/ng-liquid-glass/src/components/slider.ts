import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  isDevMode,
  model,
  numberAttribute,
  viewChild,
} from '@angular/core';
import { createLens, type LensOptions } from '../core/lens';
import { createLift } from '../core/lift';
import { createSpring, type Spring } from '../core/spring';

const unit = (value: number) => Math.min(1, Math.max(0, value));

/** How much of the white face is left while the thumb is held: clear glass. */
const HELD_FACE = 0.12;

/** The switch's lens, so a held thumb magnifies the track instead of filling blue. */
const LENS: LensOptions = {
  strength: 0.45,
  dispersion: 0,
  depth: 2,
  dome: 6,
  splay: 0.4,
};

/**
 * A horizontal slider. Drag the thumb or use the arrow keys, Home and End.
 * At rest the thumb is a white capsule, like the switch's; while held it
 * swells like a drop of water into a half-clear lens over the track. The
 * track's progress colour is `--lg-slider`.
 *
 * ```html
 * <lg-slider [(value)]="volume" [max]="100" aria-label="Volume" />
 * ```
 */
@Component({
  selector: 'lg-slider',
  template: `
    <div
      #control
      class="lg-slider"
      role="slider"
      [attr.tabindex]="disabled() ? -1 : 0"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-valuemin]="min()"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuenow]="value()"
      [attr.aria-valuetext]="valueText() || null"
      [attr.aria-disabled]="disabled() ? true : null"
      [attr.aria-orientation]="'horizontal'"
    >
      <span #bed class="lg-slider-bed" aria-hidden="true">
        <span class="lg-slider-track"><span class="lg-slider-fill"></span></span>
      </span>
      <span #inset class="lg-slider-bed lg-slider-inset" aria-hidden="true">
        <span class="lg-slider-track"></span>
      </span>
      <span #thumb class="lg-slider-thumb" aria-hidden="true"><span #face class="lg-slider-face"></span></span>
    </div>
  `,
  host: { class: 'lg-slider-host' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgSlider implements OnInit, AfterViewInit, OnDestroy {
  readonly value = model(0);
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  /** Spoken instead of the number, for example "72 percent". */
  readonly valueText = input<string>();

  private readonly control = viewChild.required<ElementRef<HTMLElement>>('control');
  private readonly bed = viewChild.required<ElementRef<HTMLElement>>('bed');
  private readonly inset = viewChild.required<ElementRef<HTMLElement>>('inset');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly face = viewChild.required<ElementRef<HTMLElement>>('face');

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private position?: Spring;
  private teardown?: () => void;
  private dragging = false;

  constructor() {
    effect(() => {
      const next = this.fraction();
      this.position?.set(next, this.dragging);
    });
  }

  ngOnInit(): void {
    if (isDevMode() && !this.ariaLabel() && !this.ariaLabelledby())
      console.error('ng-liquid-glass: <lg-slider> needs an aria-label or aria-labelledby.');
  }

  ngAfterViewInit(): void {
    if (this.browser) this.teardown = this.attach();
  }

  ngOnDestroy(): void {
    this.teardown?.();
    this.teardown = undefined;
  }

  private fraction(): number {
    const span = this.max() - this.min();
    return span === 0 ? 0 : unit((this.value() - this.min()) / span);
  }

  private quantize(raw: number): number {
    const min = this.min();
    const max = this.max();
    const step = this.step() || 1;
    const clamped = Math.min(max, Math.max(min, raw));
    const stepped = min + Math.round((clamped - min) / step) * step;
    return Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
  }

  private attach(): () => void {
    const el = this.control().nativeElement;
    const face = this.face().nativeElement;
    const lens = createLens(this.thumb().nativeElement, this.inset().nativeElement, LENS, this.bed().nativeElement);
    let pos = this.fraction();
    let scale = 1;
    const paint = () => {
      el.style.setProperty('--lg-pos', String(pos));
      el.style.setProperty('--lg-scale', String(scale));
      lens.update();
    };
    const position = createSpring(pos, 1e3, 80, (value) => {
      pos = value;
      paint();
    });
    // The raw lift overshoots, so the thumb swells and settles like a drop.
    const lift = createLift(lens, (value) => {
      const raised = unit(value);
      scale = 1 + 0.3 * value;
      face.style.opacity = String(1 - (1 - HELD_FACE) * raised);
      el.style.setProperty('--lg-lift', String(raised));
      paint();
    });
    this.position = position;
    position.paint();
    lift.paint();

    const fromX = (clientX: number) => {
      const box = el.getBoundingClientRect();
      const thumb = this.thumb().nativeElement.offsetWidth;
      const travel = box.width - thumb;
      const along = travel <= 0 ? 0 : unit((clientX - box.left - thumb / 2) / travel);
      return this.quantize(this.min() + along * (this.max() - this.min()));
    };
    let pointer: number | null = null;
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || this.disabled()) return;
      pointer = event.pointerId;
      this.dragging = true;
      el.setAttribute('data-dragging', '');
      if (event.isTrusted) el.setPointerCapture(event.pointerId);
      this.value.set(fromX(event.clientX));
      lift.raise(true);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer || this.disabled()) return;
      this.value.set(fromX(event.clientX));
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      this.dragging = false;
      el.removeAttribute('data-dragging');
      lift.raise(false);
      if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
    };
    const key = (event: KeyboardEvent) => {
      if (this.disabled()) return;
      const span = this.max() - this.min();
      const page = Math.max(this.step() || 1, span / 10);
      const dir =
        event.key === 'ArrowRight' || event.key === 'ArrowUp'
          ? this.step() || 1
          : event.key === 'ArrowLeft' || event.key === 'ArrowDown'
            ? -(this.step() || 1)
            : event.key === 'PageUp'
              ? page
              : event.key === 'PageDown'
                ? -page
                : 0;
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        this.value.set(event.key === 'Home' ? this.min() : this.max());
        return;
      }
      if (!dir) return;
      event.preventDefault();
      this.value.set(this.quantize(this.value() + dir));
    };
    const observer = new ResizeObserver(() => {
      position.paint();
      lens.refit();
    });
    observer.observe(el);

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('keydown', key);
    return () => {
      this.position = undefined;
      position.stop();
      lift.stop();
      lens.destroy();
      observer.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('lostpointercapture', up);
      el.removeEventListener('keydown', key);
    };
  }
}
