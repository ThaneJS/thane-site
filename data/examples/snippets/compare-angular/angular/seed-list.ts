import { CurrencyPipe } from '@angular/common';
import { Component, computed, resource, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fetchSeeds } from './api';

@Component({
  selector: 'app-seed-list',
  imports: [CurrencyPipe, FormsModule],
  template: `
    <label for="seed-search">Find a seed</label>
    <input id="seed-search" type="search" [(ngModel)]="query" />
    @if (seeds.hasValue()) {
      <ul>
        @for (seed of shown(); track seed.id) {
          <li>{{ seed.name }}: {{ seed.price | currency: 'GBP' }}</li>
        }
      </ul>
      <p>{{ shown().length }} packets, {{ total() | currency: 'GBP' }} in all</p>
    } @else if (seeds.error()) {
      <p role="alert">The seeds did not load.</p>
    } @else {
      <p>Loading the seeds</p>
    }
  `,
})
export class SeedList {
  protected readonly query = signal('');
  protected readonly seeds = resource({ loader: ({ abortSignal }) => fetchSeeds(abortSignal) });
  protected readonly shown = computed(() => {
    const all = this.seeds.hasValue() ? this.seeds.value() : [];
    return all.filter((seed) => seed.name.toLowerCase().includes(this.query().toLowerCase()));
  });
  protected readonly total = computed(() => this.shown().reduce((sum, seed) => sum + seed.price, 0));
}
