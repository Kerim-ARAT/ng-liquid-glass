import { Component } from '@angular/core';
import { Studio } from './studio';

@Component({
  selector: 'app-root',
  imports: [Studio],
  template: '<app-studio />',
})
export class App {}
