import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import { createLens, type LensOptions } from '../core/lens';
import { HELD_FACE, createLift } from '../core/lift';
import { createSpring, type Spring } from '../core/spring';

const TRAVEL = 21.7125;
const unit = (value: number) => Math.min(1, Math.max(0, value));
const held = (at: number, moved: boolean) => moved || performance.now() - at >= 150;

const LENS: LensOptions = {
  strength: 0.45,
  strengthProperty: '--lg-switch-bend',
  dispersion: 1,
  depth: 2,
  dome: 6,
  splay: 0.4,
};

/**
 * An on/off switch, as iOS 26's: tap or drag the thumb, which lifts into a
 * lens over the track while held. Its "on" colour is `--lg-on`.
 *
 * ```html
 * <lg-switch [(checked)]="dark" aria-label="Dark mode" />
 * ```
 */
@Component({
  selector: 'lg-switch',
  template: `
    <button
      #control
      type="button"
      role="switch"
      class="lg-switch"
      [attr.aria-checked]="checked()"
      [disabled]="disabled()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
    >
      <span #bed class="lg-switch-bed" aria-hidden="true">
        <span class="lg-switch-track"><span #fill class="lg-switch-fill"></span></span>
      </span>
      <span #inset class="lg-switch-bed lg-switch-inset" aria-hidden="true">
        <span class="lg-switch-track"><span #insetFill class="lg-switch-fill"></span></span>
      </span>
      <span #thumb class="lg-switch-thumb" aria-hidden="true"><span #face class="lg-thumb-face"></span></span>
    </button>
  `,
  host: { class: 'lg-switch-host', '[attr.aria-label]': 'null', '[attr.aria-labelledby]': 'null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgSwitch implements AfterViewInit, OnDestroy {
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  private readonly control = viewChild.required<ElementRef<HTMLButtonElement>>('control');
  private readonly bed = viewChild.required<ElementRef<HTMLElement>>('bed');
  private readonly inset = viewChild.required<ElementRef<HTMLElement>>('inset');
  private readonly fill = viewChild.required<ElementRef<HTMLElement>>('fill');
  private readonly insetFill = viewChild.required<ElementRef<HTMLElement>>('insetFill');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  private readonly face = viewChild.required<ElementRef<HTMLElement>>('face');

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private springs?: { position: Spring; color: Spring };
  private teardown?: () => void;

  constructor() {
    effect(() => {
      const on = this.checked() ? 1 : 0;
      this.springs?.position.set(on);
      this.springs?.color.set(on);
    });
  }

  ngAfterViewInit(): void {
    if (this.browser) this.teardown = this.attach();
  }

  ngOnDestroy(): void {
    this.teardown?.();
    this.teardown = undefined;
  }

  private attach(): () => void {
    const el = this.control().nativeElement;
    const fills = [this.fill().nativeElement, this.insetFill().nativeElement];
    const thumb = this.thumb().nativeElement;
    const face = this.face().nativeElement;
    const lens = createLens(thumb, this.inset().nativeElement, LENS, this.bed().nativeElement);
    const isOn = () => this.checked();
    const setOn = (next: boolean) => this.checked.set(next);
    let x = 0;
    let scale = 0.65;
    const paint = () => {
      thumb.style.transform = `translate(${x}px, -50%) scale(${scale})`;
      lens.update();
    };
    const initial = isOn() ? 1 : 0;
    const position = createSpring(initial, 1e3, 80, (value) => {
      x = value * TRAVEL;
      paint();
    });
    const color = createSpring(initial, 1e3, 80, (value) => {
      for (const fill of fills) fill.style.opacity = String(unit(value));
    });
    // The raw lift overshoots, so the thumb swells and settles like a drop.
    const lift = createLift(lens, (value) => {
      scale = 0.65 + 0.32 * value;
      face.style.opacity = String(1 - (1 - HELD_FACE) * unit(value));
      el.style.setProperty('--lg-lift', String(unit(value)));
      paint();
    });
    this.springs = { position, color };
    position.paint();
    color.paint();
    lift.paint();

    let gesture: {
      id: number;
      x: number;
      y: number;
      from: number;
      moved: boolean;
      at: number;
      box: DOMRect;
    } | null = null;
    let ignoreClick = false;

    const sync = () => {
      position.set(isOn() ? 1 : 0);
      color.set(isOn() ? 1 : 0);
    };
    const settle = (next?: boolean) => {
      const old = gesture;
      gesture = null;
      lift.raise(false);
      if (old && el.hasPointerCapture(old.id)) el.releasePointerCapture(old.id);
      if (next === undefined || next === isOn()) return sync();
      setOn(next);
      requestAnimationFrame(sync);
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || el.disabled) return;
      event.preventDefault();
      ignoreClick = false;
      gesture = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        from: isOn() ? 1 : 0,
        moved: false,
        at: performance.now(),
        box: el.getBoundingClientRect(),
      };
      el.setPointerCapture(event.pointerId);
      lift.raise(true);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== gesture?.id) return;
      const dx = event.clientX - gesture.x;
      const dy = Math.abs(event.clientY - gesture.y);
      if (!held(gesture.at, gesture.moved) && dy > 10 && dy > Math.abs(dx) + 4) {
        ignoreClick = true;
        return settle();
      }
      if (!gesture.moved && Math.abs(dx) < 4) return;
      gesture.moved = true;
      // The thumb stops at the ends of its track, however far the pointer goes.
      const value = gesture.from + dx / TRAVEL;
      position.set(unit(value));
      color.set(value > 0.5 ? 1 : 0);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== gesture?.id) return;
      ignoreClick = true;
      const { from, x: startX, moved, box } = gesture;
      const value = from + (event.clientX - startX) / TRAVEL;
      const near = event.clientY >= box.top - 24 && event.clientY <= box.bottom + 24;
      settle(moved ? value > 0.5 : near ? !isOn() : undefined);
    };
    const keep = (event: TouchEvent) => {
      if (gesture && event.cancelable && held(gesture.at, gesture.moved)) event.preventDefault();
    };
    const cancel = () => {
      if (!gesture) return;
      ignoreClick = true;
      settle();
    };
    const click = () => {
      if (ignoreClick) ignoreClick = false;
      else if (!el.disabled) setOn(!isOn());
    };

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('lostpointercapture', cancel);
    el.addEventListener('touchmove', keep, { passive: false });
    el.addEventListener('click', click);
    return () => {
      this.springs = undefined;
      [position, color, lift].forEach((spring) => spring.stop());
      lens.destroy();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
      el.removeEventListener('lostpointercapture', cancel);
      el.removeEventListener('touchmove', keep);
      el.removeEventListener('click', click);
    };
  }
}
