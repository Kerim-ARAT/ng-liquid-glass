import { isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, OnDestroy, PLATFORM_ID, computed, effect, inject, signal, viewChild } from '@angular/core';
import {
  GLISSE_PRESS,
  LgButton,
  LgButtonGroup,
  LgGlass,
  LgPress,
  LgSearchField,
  LgSegment,
  LgSelect,
  LgSlider,
  LgSwitch,
  LgTabBar,
  LgThemeToggle,
  LgToast,
  LgToaster,
  SOFT_PRESS,
  type LgOption,
} from 'ng-liquid-glass';
import { Language, type Lang, type Text } from './i18n';
import { Theme } from './theme';

const ROOT_VARS = ['--studio-blur', '--studio-pane', '--lg-blur', '--lg-glass', '--lg-menu-glass', '--lg-fill', '--lg-on'] as const;
const OPACITY = 72;
const BLUR = 3;
const IMPORT = "import { LgGlass } from 'ng-liquid-glass';";

/** Where the sun or moon sits in the photo, as fractions of its width and height. */
interface Spot {
  x: number;
  y: number;
}

type Sky = 'rising' | 'overhead' | 'setting';
const SKY: Record<Sky, Spot> = {
  rising: { x: 0.14, y: 0.5 },
  overhead: { x: 0.5, y: 0.16 },
  setting: { x: 0.84, y: 0.5 },
};
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Fills for filled buttons and switches. Each keeps white text at 4.5:1. */
const ACCENTS: Record<string, string> = {
  blue: '#0071e3',
  purple: '#8a2be2',
  green: '#1a7f37',
  orange: '#b85000',
};

interface Setting {
  id: 'notifications' | 'volume' | 'refraction';
  label: keyof Text;
}

/**
 * Every component on one page, in the manner of Apple's Liquid Glass
 * examples: glass controls float over a photo whose sun or moon can be
 * dragged behind them. Two sliders repaint all of the glass.
 */
@Component({
  selector: 'app-studio',
  imports: [
    LgGlass,
    LgPress,
    LgButton,
    LgButtonGroup,
    LgSwitch,
    LgSearchField,
    LgSegment,
    LgSelect,
    LgSlider,
    LgTabBar,
    LgThemeToggle,
    LgToast,
  ],
  templateUrl: './studio.html',
  styleUrl: './studio.css',
})
export class Studio implements OnDestroy {
  private readonly theme = inject(Theme);
  private readonly language = inject(Language);
  private readonly toaster = inject(LgToaster);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly dark = this.theme.dark;
  protected readonly lang = this.language.lang;
  protected readonly t = this.language.text;

  protected readonly opacity = signal(OPACITY);
  protected readonly blur = signal(BLUR);
  protected readonly query = signal('');
  protected readonly notifications = signal(true);
  protected readonly volume = signal(60);
  protected readonly refraction = signal(true);
  protected readonly liked = signal(false);
  protected readonly tab = signal<string | undefined>('explore');
  protected readonly orb = signal<Spot>({ x: 0.78, y: 0.24 });
  protected readonly sky = signal<Sky | undefined>(undefined);
  protected readonly accent = signal<string | undefined>('blue');
  protected readonly feel = signal<string | undefined>('soft');
  protected readonly dragging = signal(false);

  protected readonly pressFeel = computed(() => (this.feel() === 'quick' ? GLISSE_PRESS : SOFT_PRESS));
  /** How low the sun is, 0 high to 1 on the horizon; it warms the sky. */
  protected readonly dusk = computed(() => clamp((this.orb().y - 0.3) / 0.4, 0, 1));

  protected readonly langs: LgOption<Lang>[] = [
    { value: 'en', label: 'EN' },
    { value: 'tr', label: 'TR' },
  ];
  /** A tab bar: lg-segment with icons. Press and drag the bubble across it. */
  protected readonly tabs = computed<LgOption[]>(() => [
    { value: 'explore', label: this.t().explore, icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M15.5 8.5l-2 5-5 2 2-5Z' },
    { value: 'map', label: this.t().map, icon: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z M9 4v14M15 6v14' },
    { value: 'saved', label: this.t().saved, icon: 'M6 4h12v17l-6-4-6 4Z' },
  ]);
  protected readonly skies = computed<LgOption<Sky>[]>(() => [
    { value: 'rising', label: this.t().rising },
    { value: 'overhead', label: this.t().overhead },
    { value: 'setting', label: this.t().setting },
  ]);
  protected readonly accents = computed<LgOption[]>(() =>
    (['blue', 'purple', 'green', 'orange'] as const).map((value) => ({ value, label: this.t()[value] })),
  );
  protected readonly feels = computed<LgOption[]>(() => [
    { value: 'soft', label: this.t().soft },
    { value: 'quick', label: this.t().quick },
  ]);
  protected readonly panes = computed(() => [
    { name: this.t().notes, meta: this.t().notesMeta },
    { name: this.t().files, meta: this.t().filesMeta },
    { name: this.t().calendar, meta: this.t().calendarMeta },
  ]);

  private readonly settings: Setting[] = [
    { id: 'notifications', label: 'notifications' },
    { id: 'volume', label: 'volume' },
    { id: 'refraction', label: 'refraction' },
  ];
  /** The settings rows the search field lets through. */
  protected readonly shown = computed(() => {
    const lang = this.lang();
    const query = this.query().trim().toLocaleLowerCase(lang);
    const text = this.t();
    return new Set(
      this.settings
        .filter((row) => !query || String(text[row.label]).toLocaleLowerCase(lang).includes(query))
        .map((row) => row.id),
    );
  });

  protected readonly glass = computed(() => this.fill(this.dark() ? '40 40 40' : '255 255 255'));
  protected readonly menu = computed(() => this.fill(this.dark() ? '28 28 30' : '255 255 255'));
  protected readonly pane = computed(() => this.fill(this.dark() ? '44 44 46' : '255 255 255'));

  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly search = viewChild.required(LgSearchField);
  private readonly settingsCard = viewChild.required<ElementRef<HTMLElement>>('settingsCard');
  private grab?: { id: number; dx: number; dy: number };

  constructor() {
    if (this.browser) {
      const sky = new URLSearchParams(location.search).get('sky');
      if (sky && Object.hasOwn(SKY, sky)) this.setSky(sky as Sky);
    }
    effect(() => {
      if (!this.browser) return;
      const root = document.documentElement.style;
      const accent = ACCENTS[this.accent() ?? 'blue'];
      root.setProperty('--studio-blur', `${this.blur()}px`);
      root.setProperty('--studio-pane', this.pane());
      root.setProperty('--lg-blur', `${this.blur()}px`);
      root.setProperty('--lg-glass', this.glass());
      root.setProperty('--lg-menu-glass', this.menu());
      root.setProperty('--lg-fill', accent);
      root.setProperty('--lg-on', accent);
    });
  }

  ngOnDestroy(): void {
    if (!this.browser) return;
    for (const name of ROOT_VARS) document.documentElement.style.removeProperty(name);
  }

  protected resetDials(): void {
    this.opacity.set(OPACITY);
    this.blur.set(BLUR);
    this.notify(this.t().dialsReset);
  }

  // The sun and the moon

  protected lift(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    const orb = event.currentTarget as HTMLElement;
    const box = orb.getBoundingClientRect();
    orb.setPointerCapture(event.pointerId);
    orb.focus();
    this.grab = {
      id: event.pointerId,
      dx: event.clientX - (box.left + box.width / 2),
      dy: event.clientY - (box.top + box.height / 2),
    };
    this.dragging.set(true);
  }

  protected carry(event: PointerEvent): void {
    if (event.pointerId !== this.grab?.id) return;
    const box = this.hero().nativeElement.getBoundingClientRect();
    this.place({
      x: (event.clientX - this.grab.dx - box.left) / box.width,
      y: (event.clientY - this.grab.dy - box.top) / box.height,
    });
  }

  protected drop(event: PointerEvent): void {
    if (event.pointerId !== this.grab?.id) return;
    this.grab = undefined;
    this.dragging.set(false);
  }

  protected nudge(event: KeyboardEvent): void {
    const step = event.shiftKey ? 0.1 : 0.02;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const { x, y } = this.orb();
    this.place({ x: x + move[0], y: y + move[1] });
  }

  protected setSky(sky: Sky | undefined): void {
    this.sky.set(sky);
    if (sky) this.orb.set(SKY[sky]);
  }

  private place(spot: Spot): void {
    this.sky.set(undefined);
    this.orb.set({ x: clamp(spot.x, 0.04, 0.96), y: clamp(spot.y, 0.06, 0.97) });
  }

  // Actions

  protected like(): void {
    this.liked.update((liked) => !liked);
    this.notify(this.liked() ? this.t().faved : this.t().unfaved);
  }

  protected toggleNotifications(): void {
    this.notifications.update((on) => !on);
    this.notify(this.notifications() ? this.t().notificationsOn : this.t().notificationsOff);
  }

  protected openSearch(): void {
    this.query.set('');
    this.settingsCard().nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    this.search().focus();
  }

  protected async copy(text: string, done: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notify(done);
    } catch {
      this.notify(this.t().copyFailed);
    }
  }

  protected shareLink(): void {
    const url = new URL(location.href);
    url.searchParams.set('lang', this.lang());
    url.searchParams.set('theme', this.dark() ? 'dark' : 'light');
    const sky = this.sky();
    if (sky) url.searchParams.set('sky', sky);
    else url.searchParams.delete('sky');
    void this.copy(url.href, this.t().linkCopied);
  }

  protected copyImport(): void {
    void this.copy(IMPORT, this.t().importCopied);
  }

  protected opened(name: string): string {
    return this.t().opened.replace('{name}', name);
  }

  protected notify(message: string): void {
    this.toaster.show(message);
  }

  private fill(channels: string): string {
    return `rgb(${channels} / ${this.opacity() / 100})`;
  }
}
