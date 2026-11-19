import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, OnDestroy, PLATFORM_ID, booleanAttribute, inject, input } from '@angular/core';
import { refract, type Fitting } from '../core/refraction';

/**
 * Real glass: frost, a lit rim and, in Chromium, a refracted edge.
 * Tune it with CSS variables: `--lg-glass`, `--lg-glass-bend`,
 * `--lg-glass-dispersion`, `--lg-rim-shine` and `--lg-blur`.
 * Call `refit()` after changing them at runtime.
 *
 * Glass inside other glass doesn't refract: nested backdrop filters are
 * costly, so the stylesheet gives it an opaque fill instead.
 */
@Directive({
  selector: '[lgGlass]',
  exportAs: 'lgGlass',
  host: { class: 'lg-glass' },
})
export class LgGlass implements AfterViewInit, OnDestroy {
  /**
   * Whether the edge bends the backdrop. Turn it off for large or heavily
   * blurred glass that sits over scrolling content, where the bend is hard to
   * see and its filter costs frames; frost and rim stay.
   */
  readonly bend = input(true, { alias: 'lgGlassBend', transform: booleanAttribute });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private fitting?: Fitting;

  ngAfterViewInit(): void {
    if (!this.browser || this.element.parentElement?.closest('.lg-glass')) return;
    this.fitting = refract(this.element, false, this.bend());
  }

  /** Reads the glass's size and CSS variables again and redraws its rim and lens. */
  refit(): void {
    this.fitting?.refit();
  }

  ngOnDestroy(): void {
    this.fitting?.stop();
    this.fitting = undefined;
  }
}
