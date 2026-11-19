import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, OnDestroy, PLATFORM_ID, inject, input } from '@angular/core';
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
  /** Overrides the springs; `GLISSE_PRESS` is glisse's original, quicker feel. */
  readonly lgPressFeel = input<PressFeels>(SOFT_PRESS);

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private detach?: () => void;

  ngAfterViewInit(): void {
    if (this.browser) this.detach = attachPress(this.element, this.lgPressFeel());
  }

  ngOnDestroy(): void {
    this.detach?.();
    this.detach = undefined;
  }
}
