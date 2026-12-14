import { ChangeDetectionStrategy, Component, Injectable, ViewEncapsulation, computed, inject, input, signal } from '@angular/core';
import { LgGlass } from '../directives/glass';

/**
 * Shows one short message at a time in every `<lg-toast />` on the page.
 *
 * ```ts
 * inject(LgToaster).show('Changes saved');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class LgToaster {
  readonly message = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  /** Shows `message` for `duration` milliseconds, replacing any other. */
  show(message: string, duration = 2800): void {
    clearTimeout(this.timer);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(null), duration);
  }

  clear(): void {
    clearTimeout(this.timer);
    this.message.set(null);
  }
}

/**
 * A glass toast at the bottom of the screen, announced politely to screen
 * readers. Place one per app; it shows what `LgToaster.show()` sends, or its
 * own `message` when that is bound.
 *
 * ```html
 * <lg-toast />
 * ```
 */
@Component({
  selector: 'lg-toast',
  imports: [LgGlass],
  template: `
    <div class="lg-toast-region" role="status" aria-live="polite">
      @if (shown(); as text) {
        <div class="lg-toast" lgGlass animate.enter="lg-toast-in" animate.leave="lg-toast-out">{{ text }}</div>
      }
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LgToast {
  /** A message to show instead of the toaster's; `null` hides it. */
  readonly message = input<string | null | undefined>(undefined);
  private readonly toaster = inject(LgToaster);
  protected readonly shown = computed(() => {
    const own = this.message();
    return own === undefined ? this.toaster.message() : own;
  });
}
