import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ViewEncapsulation,
  booleanAttribute,
  input,
  isDevMode,
} from '@angular/core';
import { LgGlass } from '../directives/glass';
import { LgPress } from '../directives/press';

/**
 * A glass button. Put an `<svg>` before the label for an icon; with `icon`
 * set it's a round, icon-only button and needs an `aria-label`.
 *
 * ```html
 * <lg-button (click)="save()">Save</lg-button>
 * <lg-button variant="filled">Send</lg-button>
 * <lg-button icon aria-label="Settings"><svg>…</svg></lg-button>
 * ```
 */
@Component({
  selector: 'lg-button',
  imports: [LgGlass, LgPress],
  template: `
    <button
      lgGlass
      lgPress
      class="lg-button"
      [lgGlassBend]="bend()"
      [attr.data-size]="size() === 'regular' ? null : size()"
      [attr.type]="type()"
      [disabled]="disabled()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-pressed]="pressed() ?? null"
      [attr.data-variant]="variant() === 'filled' ? 'filled' : null"
      [attr.data-icon]="icon() ? 'only' : null"
      [attr.data-tint]="tint() ? '' : null"
      [attr.data-destructive]="destructive() ? '' : null"
      [style.--lg-tint]="tint() || null"
    >
      <ng-content />
    </button>
  `,
  host: { class: 'lg-button-host', '[attr.aria-label]': 'null' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgButton implements OnInit {
  /** `glass` is clear; `filled` fills it with `--lg-fill` (or `tint`) for the primary action. */
  readonly variant = input<'glass' | 'filled'>('glass');
  /** Any CSS colour: a glass button's label, or a filled button's fill. */
  readonly tint = input<string>();
  /** A round button showing only its projected icon. Requires `aria-label`. */
  readonly icon = input(false, { transform: booleanAttribute });
  /** Marks an action that deletes or can't be undone. */
  readonly destructive = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  /** `small` is 32px tall, `regular` 40px and `large` 48px, the size of iOS toolbar buttons. */
  readonly size = input<'small' | 'regular' | 'large'>('regular');
  /** Whether the edge bends the backdrop; see `lgGlassBend`. */
  readonly bend = input(true, { transform: booleanAttribute });
  /** Sets `aria-pressed`, for toggle buttons. */
  readonly pressed = input<boolean>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  ngOnInit(): void {
    if (isDevMode() && this.icon() && !this.ariaLabel())
      console.error('ng-liquid-glass: an icon-only <lg-button> needs an aria-label.');
  }
}
