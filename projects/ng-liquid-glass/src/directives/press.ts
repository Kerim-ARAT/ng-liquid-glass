import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, OnDestroy, PLATFORM_ID, effect, inject, input } from '@angular/core';
import { attachPress, type PressFeels } from '../core/press';

/**
 * Softer than glisse's own springs, so a press settles in about half a
 * second and reads as glass rather than a snap.
 */
export const SOFT_PRESS: PressFeels = {
  pointer: { grow: 6, press: [120, 21], release: [80, 16] },
  touch: { grow: 12, press: [140, 22], release: [90, 15] },
};

/**
 * Makes the element swell under the pointer and lean toward a drag, and
 * lights `::after` of glass where it's held. Under `prefers-reduced-motion`
 * it jumps instead of springing.
 */
@Directive({
  selector: '[lgPress]',
})
export class LgPress implements AfterViewInit, OnDestroy {
  /**
   * Overrides the springs; `GLISSE_PRESS` is glisse's original, quicker feel.
   * It can change at any time.
   */
  readonly lgPressFeel = input<PressFeels>(SOFT_PRESS);

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private detach?: () => void;
  private ready = false;

  constructor() {
    effect(() => {
      const feel = this.lgPressFeel();
      if (this.ready) this.attach(feel);
    });
  }

  ngAfterViewInit(): void {
    if (!this.browser) return;
    this.ready = true;
    this.attach(this.lgPressFeel());
  }

  ngOnDestroy(): void {
    this.ready = false;
    this.detach?.();
    this.detach = undefined;
  }

  private attach(feel: PressFeels): void {
    this.detach?.();
    this.detach = attachPress(this.element, feel);
  }
}
