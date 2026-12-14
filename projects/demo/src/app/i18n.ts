import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

export type Lang = 'en' | 'tr';

const EN = {
  title: 'ng-liquid-glass · Liquid glass for Angular',
  intro:
    'Frosted, lit and, in Chrome and Edge, refracting surfaces with springy controls. Standalone components, signals, zoneless and SSR-safe.',
  heading: 'Liquid glass for Angular',
  source: 'Source code on GitHub',
  language: 'Language',
  darkTheme: 'Dark theme',

  opacity: 'Opacity',
  blur: 'Blur',
  resetDials: 'Reset opacity and blur',
  dialsReset: 'Opacity and blur are back to their defaults',

  sample: 'Sample app',
  place: 'Lakeside Trail',
  bodyDay: 'Toolbars and tab bars float on glass above the content. Drag the sun behind them: in Chrome and Edge, their edges bend the light.',
  bodyNight: 'Toolbars and tab bars float on glass above the content. Drag the moon behind them: in Chrome and Edge, their edges bend the light.',
  info: 'How to use this view',
  infoToast: 'Drag the sun or the moon. You can also focus it and move it with the arrow keys.',
  share: 'Share',
  linkCopied: 'Link copied to the clipboard',
  copyFailed: 'The browser blocked the clipboard',
  favorite: 'Favorite',
  faved: 'Added to favorites',
  unfaved: 'Removed from favorites',
  sections: 'Sample app sections',
  explore: 'Explore',
  map: 'Map',
  saved: 'Saved',
  searchSettings: 'Search settings',
  sun: 'Sun. Drag it, or move it with the arrow keys.',
  moon: 'Moon. Drag it, or move it with the arrow keys.',

  glass: 'Glass',
  glassLead: 'lgGlass turns any element into glass. Keep it to a few surfaces at a time, such as a toolbar, a floating button or a toast.',
  bentTitle: 'Refracted edge',
  bentText: 'In Chrome and Edge, the rim bends whatever is behind it.',
  frostTitle: 'Frost only',
  frostText: 'Blur and a lit rim without the bend. Cheaper on large surfaces.',
  pressTitle: 'Press to swell',
  pressText: 'Press and drag: the glass grows and leans toward your pointer.',

  buttons: 'Buttons',
  buttonsLead: 'lg-button comes in glass and filled variants, with tinted, destructive, icon-only and disabled states.',
  save: 'Save',
  savedToast: 'Changes saved',
  send: 'Send',
  sent: 'Message sent',
  archive: 'Archive',
  archived: 'Moved to Archive',
  delete: 'Delete',
  deleted: 'Moved to Trash',
  notifications: 'Notifications',
  notificationsOn: 'Notifications are on',
  notificationsOff: 'Notifications are off',
  unavailable: 'Unavailable',

  settings: 'Settings',
  settingsLead: 'A search field, switches and a slider. Type in the field to filter the list.',
  clearSearch: 'Clear search',
  volume: 'Volume',
  refraction: 'Refraction',
  refractionNote: 'Chrome and Edge',
  noMatch: 'No settings match your search.',

  choices: 'Choices',
  choicesLead: 'lg-segment and lg-select. Tap a choice and the pill hops there as a glass bubble; hold it to drag. The menu opens in an overlay.',
  sky: 'Sun and moon',
  rising: 'Rising',
  overhead: 'Overhead',
  setting: 'Setting',
  accent: 'Accent color',
  blue: 'Blue',
  purple: 'Purple',
  green: 'Green',
  orange: 'Orange',
  feel: 'Press feel',
  soft: 'Soft',
  quick: 'Quick',

  panes: 'Panes',
  panesLead: 'lg-pane gives repeated surfaces, such as rows and cards, the look of glass without a backdrop filter.',
  notes: 'Notes',
  notesMeta: '12 notes',
  files: 'Files',
  filesMeta: '3 recent files',
  calendar: 'Calendar',
  calendarMeta: '2 events today',
  opened: '{name} opened',

  nested: 'Glass in glass',
  nestedLead: 'Stacked backdrop filters are slow, so the library never draws two.',
  nestedBody: 'The inner button gets an opaque fill instead of a second backdrop filter, which keeps it fast and its text legible.',
  copyImport: 'Copy import',
  importCopied: 'Import copied to the clipboard',

  footer: 'MIT licensed. Glass rendering and spring physics adapted from glisse by Kelvin Zhang.',
};

export type Text = typeof EN;

const TR: Text = {
  title: 'ng-liquid-glass · Angular için liquid glass',
  intro:
    'Buzlu, ışıklı ve Chrome ile Edge’de ışığı kıran yüzeyler, yaylı kontroller. Bağımsız (standalone) bileşenler, sinyaller; zone gerektirmez, SSR ile çalışır.',
  heading: 'Angular için liquid glass',
  source: 'GitHub’daki kaynak kodu',
  language: 'Dil',
  darkTheme: 'Koyu tema',

  opacity: 'Opaklık',
  blur: 'Bulanıklık',
  resetDials: 'Opaklığı ve bulanıklığı sıfırla',
  dialsReset: 'Opaklık ve bulanıklık varsayılana döndü',

  sample: 'Örnek uygulama',
  place: 'Göl Kıyısı Parkuru',
  bodyDay: 'Araç çubukları ve sekme çubuğu, içeriğin üstünde camdan bir katmanda yüzer. Güneşi arkalarına sürükleyin: Chrome ve Edge’de kenarları ışığı büker.',
  bodyNight: 'Araç çubukları ve sekme çubuğu, içeriğin üstünde camdan bir katmanda yüzer. Ayı arkalarına sürükleyin: Chrome ve Edge’de kenarları ışığı büker.',
  info: 'Bu görünüm nasıl kullanılır',
  infoToast: 'Güneşi ya da ayı sürükleyin. Üzerine odaklanıp ok tuşlarıyla da taşıyabilirsiniz.',
  share: 'Paylaş',
  linkCopied: 'Bağlantı panoya kopyalandı',
  copyFailed: 'Tarayıcı panoya erişimi engelledi',
  favorite: 'Favori',
  faved: 'Favorilere eklendi',
  unfaved: 'Favorilerden çıkarıldı',
  sections: 'Örnek uygulama bölümleri',
  explore: 'Keşfet',
  map: 'Harita',
  saved: 'Kaydedilenler',
  searchSettings: 'Ayarlarda ara',
  sun: 'Güneş. Sürükleyin ya da ok tuşlarıyla taşıyın.',
  moon: 'Ay. Sürükleyin ya da ok tuşlarıyla taşıyın.',

  glass: 'Cam',
  glassLead: 'lgGlass her öğeyi cama çevirir. Aynı anda birkaç yüzeyde kullanın: araç çubuğu, yüzen bir düğme ya da bildirim gibi.',
  bentTitle: 'Kırılan kenar',
  bentText: 'Chrome ve Edge’de kenar, arkasında ne varsa büker.',
  frostTitle: 'Yalnızca buzlu',
  frostText: 'Bulanıklık ve ışıklı kenar var, bükülme yok. Büyük yüzeylerde daha hafiftir.',
  pressTitle: 'Basınca şişer',
  pressText: 'Basılı tutup sürükleyin: cam büyür ve imlecin yönüne yaslanır.',

  buttons: 'Düğmeler',
  buttonsLead: 'lg-button’ın cam ve dolu türleri var; renkli, yıkıcı, yalnızca simgeli ve devre dışı hâlleriyle.',
  save: 'Kaydet',
  savedToast: 'Değişiklikler kaydedildi',
  send: 'Gönder',
  sent: 'Mesaj gönderildi',
  archive: 'Arşivle',
  archived: 'Arşive taşındı',
  delete: 'Sil',
  deleted: 'Çöp kutusuna taşındı',
  notifications: 'Bildirimler',
  notificationsOn: 'Bildirimler açık',
  notificationsOff: 'Bildirimler kapalı',
  unavailable: 'Kullanılamaz',

  settings: 'Ayarlar',
  settingsLead: 'Arama kutusu, anahtarlar ve kaydırıcı. Listeyi süzmek için kutuya yazın.',
  clearSearch: 'Aramayı temizle',
  volume: 'Ses',
  refraction: 'Işık kırılması',
  refractionNote: 'Chrome ve Edge',
  noMatch: 'Aramanızla eşleşen ayar yok.',

  choices: 'Seçimler',
  choicesLead: 'lg-segment ve lg-select. Bir seçeneğe dokunun, seçim cam bir baloncuk olarak oraya sıçrasın; basılı tutup sürükleyebilirsiniz. Menü ayrı bir katmanda açılır.',
  sky: 'Güneş ve ay',
  rising: 'Doğuyor',
  overhead: 'Tepede',
  setting: 'Batıyor',
  accent: 'Vurgu rengi',
  blue: 'Mavi',
  purple: 'Mor',
  green: 'Yeşil',
  orange: 'Turuncu',
  feel: 'Basma hissi',
  soft: 'Yumuşak',
  quick: 'Hızlı',

  panes: 'Paneller',
  panesLead: 'lg-pane, satır ve kart gibi tekrar eden yüzeylere arka plan filtresi kullanmadan cam görünümü verir.',
  notes: 'Notlar',
  notesMeta: '12 not',
  files: 'Dosyalar',
  filesMeta: '3 son dosya',
  calendar: 'Takvim',
  calendarMeta: 'Bugün 2 etkinlik',
  opened: '{name} açıldı',

  nested: 'Cam içinde cam',
  nestedLead: 'Üst üste binen arka plan filtreleri yavaştır; kütüphane hiçbir zaman ikisini birden çizmez.',
  nestedBody: 'İçteki düğme ikinci bir arka plan filtresi yerine opak bir dolgu alır; böylece hem hızlı kalır hem de yazısı okunur.',
  copyImport: 'Import satırını kopyala',
  importCopied: 'Import satırı panoya kopyalandı',

  footer: 'MIT lisanslıdır. Cam çizimi ve yay fiziği Kelvin Zhang’ın glisse kütüphanesinden uyarlanmıştır.',
};

const TEXT: Record<Lang, Text> = { en: EN, tr: TR };
const KEY = 'ng-liquid-glass-demo-lang';

/**
 * The demo's language: English unless `?lang=tr` or an earlier choice says
 * Turkish.
 */
@Injectable({ providedIn: 'root' })
export class Language {
  private readonly document = inject(DOCUMENT);
  readonly lang = signal<Lang>(this.initial());
  readonly text = computed(() => TEXT[this.lang()]);

  constructor() {
    effect(() => {
      const lang = this.lang();
      this.document.documentElement.lang = lang;
      this.document.title = TEXT[lang].title;
      try {
        this.document.defaultView?.localStorage.setItem(KEY, lang);
      } catch {
        // Storage can be blocked; the choice still holds for this visit.
      }
    });
  }

  private initial(): Lang {
    const view = this.document.defaultView;
    if (!view) return 'en';
    let asked = new URLSearchParams(view.location.search).get('lang');
    try {
      asked ??= view.localStorage.getItem(KEY);
    } catch {
      // Ignore blocked storage.
    }
    return asked === 'tr' ? 'tr' : 'en';
  }
}
