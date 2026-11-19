import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LgButton, LgGlass, LgSearchField, LgSegment, LgSelect, LgSwitch, type LgOption } from 'ng-liquid-glass';
import { DEPARTMENTS, PEOPLE, STATUS, type Person } from './people';
import { Theme } from './theme';

const collator = new Intl.Collator('tr');
const fold = (text: string) => text.toLocaleLowerCase('tr');
const AVATARS = ['#0b5cad', '#7a3db8', '#b0306a', '#1f7a4d', '#a14f00', '#2f5f8a', '#8a3b2f', '#4f5a12'];

@Component({
  selector: 'app-directory',
  imports: [RouterLink, LgGlass, LgButton, LgSwitch, LgSearchField, LgSegment, LgSelect],
  templateUrl: './directory.html',
  styleUrl: './directory.css',
})
export class Directory {
  private readonly theme = inject(Theme);
  protected readonly dark = this.theme.dark;
  protected readonly query = signal('');
  protected readonly view = signal<string | undefined>('all');
  protected readonly department = signal<string | undefined>('all');
  protected readonly sort = signal<string | undefined>('name');
  protected readonly toast = signal<string | null>(null);

  protected readonly views: LgOption[] = [
    { value: 'all', label: 'Tümü' },
    { value: 'online', label: STATUS.online },
    { value: 'away', label: STATUS.away },
  ];
  protected readonly departments: LgOption[] = [
    { value: 'all', label: 'Tüm bölümler' },
    ...Object.entries(DEPARTMENTS).map(([value, label]) => ({ value, label })),
  ];
  protected readonly sorts: LgOption[] = [
    { value: 'name', label: 'Ada göre' },
    { value: 'recent', label: 'En yeni' },
    { value: 'team', label: 'Bölüme göre' },
  ];
  protected readonly departmentName = DEPARTMENTS;
  protected readonly statusName = STATUS;

  protected readonly people = computed(() => {
    const query = fold(this.query().trim());
    const view = this.view();
    const department = this.department();
    const found = PEOPLE.filter(
      (person) =>
        (view === 'all' || person.status === view) &&
        (department === 'all' || person.department === department) &&
        (!query || fold(`${person.name} ${person.title} ${DEPARTMENTS[person.department]}`).includes(query)),
    );
    switch (this.sort()) {
      case 'recent':
        return found.sort((a, b) => b.id - a.id);
      case 'team':
        return found.sort((a, b) => collator.compare(DEPARTMENTS[a.department], DEPARTMENTS[b.department]) || collator.compare(a.name, b.name));
      default:
        return found.sort((a, b) => collator.compare(a.name, b.name));
    }
  });

  private toastTimer?: ReturnType<typeof setTimeout>;

  protected initials(person: Person): string {
    return person.name
      .split(' ')
      .map((part) => part[0])
      .join('');
  }

  protected avatar(person: Person): string {
    return AVATARS[person.id % AVATARS.length];
  }

  protected notify(message: string): void {
    clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2600);
  }

  protected reset(): void {
    this.query.set('');
    this.view.set('all');
    this.department.set('all');
    this.sort.set('name');
    this.notify('Filtreler sıfırlandı');
  }
}
