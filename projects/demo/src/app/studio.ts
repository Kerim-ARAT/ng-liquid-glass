import { isPlatformBrowser } from '@angular/common';
import { Component, OnDestroy, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LgButton, LgGlass, LgPress, LgSearchField, LgSegment, LgSelect, LgSwitch, type LgOption } from 'ng-liquid-glass';
import { Theme } from './theme';

const ROOT_VARS = ['--studio-blur', '--lg-blur', '--lg-glass', '--lg-menu-glass', '--lg-pane'] as const;

/**
 * Every component on one page. Two sliders repaint all of the glass: the
 * fill's opacity and the backdrop blur, including the open menu and the toast.
 */
@Component({
  selector: 'app-studio',
  imports: [RouterLink, LgGlass, LgPress, LgButton, LgSwitch, LgSearchField, LgSegment, LgSelect],
  templateUrl: './studio.html',
  styleUrl: './studio.css',
})
export class Studio implements OnDestroy {
  private readonly theme = inject(Theme);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly dark = this.theme.dark;

  protected readonly opacity = signal(72);
  protected readonly blur = signal(3);
  protected readonly query = signal('');
  protected readonly on = signal(true);
  protected readonly view = signal<string | undefined>('glass');
  protected readonly finish = signal<string | undefined>('frost');
  protected readonly size = signal<string | undefined>('regular');
  protected readonly toast = signal<string | null>(null);

  protected readonly views: LgOption[] = [
    { value: 'all', label: 'Tümü' },
    { value: 'glass', label: 'Cam' },
    { value: 'solid', label: 'Dolu' },
  ];
  protected readonly finishes: LgOption[] = [
    { value: 'frost', label: 'Buzlu' },
    { value: 'clear', label: 'Berrak' },
    { value: 'tint', label: 'Renkli' },
  ];
  protected readonly sizes: LgOption[] = [
    { value: 'compact', label: 'Sıkı' },
    { value: 'regular', label: 'Normal' },
    { value: 'loose', label: 'Geniş' },
  ];

  protected readonly glass = computed(() => this.fill(this.theme.dark() ? '40 40 40' : '255 255 255'));
  protected readonly menu = computed(() => this.fill(this.theme.dark() ? '28 28 30' : '255 255 255'));
  protected readonly pane = computed(() => this.fill(this.theme.dark() ? '44 44 46' : '255 255 255'));

  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      if (!this.browser) return;
      const root = document.documentElement;
      root.dataset['studio'] = '';
      root.style.setProperty('--studio-blur', `${this.blur()}px`);
      root.style.setProperty('--lg-blur', `${this.blur()}px`);
      root.style.setProperty('--lg-glass', this.glass());
      root.style.setProperty('--lg-menu-glass', this.menu());
      root.style.setProperty('--lg-pane', this.pane());
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.toastTimer);
    if (!this.browser) return;
    const root = document.documentElement;
    delete root.dataset['studio'];
    for (const name of ROOT_VARS) root.style.removeProperty(name);
  }

  protected onOpacity(event: Event): void {
    this.opacity.set(Number((event.target as HTMLInputElement).value));
  }

  protected onBlur(event: Event): void {
    this.blur.set(Number((event.target as HTMLInputElement).value));
  }

  protected reset(): void {
    this.opacity.set(72);
    this.blur.set(3);
  }

  protected notify(message: string): void {
    clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2600);
  }

  private fill(channels: string): string {
    return `rgb(${channels} / ${this.opacity() / 100})`;
  }
}
