import { Routes } from '@angular/router';
import { Directory } from './directory';
import { Studio } from './studio';

export const routes: Routes = [
  { path: '', component: Directory, title: 'Ekip rehberi · ng-liquid-glass' },
  { path: 'studio', component: Studio, title: 'Cam stüdyosu · ng-liquid-glass' },
];
