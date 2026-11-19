import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  input,
  model,
  viewChild,
} from '@angular/core';
import { LgGlass } from '../directives/glass';

/**
 * A glass search field: a magnifier, the input and a clear button. It fills
 * its container's width.
 *
 * ```html
 * <lg-search-field [(value)]="query" placeholder="Search people" aria-label="Search people" />
 * ```
 */
@Component({
  selector: 'lg-search-field',
  imports: [LgGlass],
  template: `
    <div lgGlass class="lg-input" (pointerdown)="focusFrom($event)">
      <span class="lg-input-icon" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <circle cx="7" cy="7" r="4.75" />
          <path d="m10.5 10.5 3.25 3.25" />
        </svg>
      </span>
      <input
        #field
        type="search"
        enterkeyhint="search"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [attr.aria-label]="ariaLabel() || placeholder()"
        [attr.name]="name() || null"
        (input)="value.set(field.value)"
      />
      @if (value() && !disabled()) {
        <button
          type="button"
          class="lg-input-clear"
          [attr.aria-label]="clearLabel()"
          (pointerdown)="$event.preventDefault()"
          (click)="clear()"
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
            <path d="m4.5 4.5 7 7m0-7-7 7" />
          </svg>
        </button>
      }
    </div>
  `,
  host: { class: 'lg-search-field', '[attr.aria-label]': 'null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgSearchField {
  readonly value = model('');
  readonly placeholder = input('Search');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly name = input<string>();
  /** The input's accessible name. Defaults to the placeholder. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly clearLabel = input('Clear search');

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  /** Moves focus into the input. */
  focus(): void {
    this.field().nativeElement.focus();
  }

  protected focusFrom(event: PointerEvent): void {
    if (event.target === this.field().nativeElement) return;
    event.preventDefault();
    this.field().nativeElement.focus();
  }

  protected clear(): void {
    this.value.set('');
    this.focus();
  }
}
