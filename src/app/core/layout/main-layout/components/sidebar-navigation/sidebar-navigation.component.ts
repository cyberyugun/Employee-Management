import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  NavigationEnd,
  Router,
  RouterLink,
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

function normalizePath(url: string): string {
  const path = url.split(/[?#]/, 1)[0];
  return path.replace(/\/+$/, '') || '/';
}

@Component({
  selector: 'app-sidebar-navigation',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './sidebar-navigation.component.html',
  styleUrl: './sidebar-navigation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarNavigationComponent {
  private readonly router = inject(Router);

  readonly currentUrl = signal(this.router.url);

  readonly isEmployeesActive = computed(() => {
    const path = normalizePath(this.currentUrl());

    return path === '/employees' ||
      (path.startsWith('/employees/') && path !== '/employees/new');
  });

  readonly isAddEmployeeActive = computed(
    () => normalizePath(this.currentUrl()) === '/employees/new',
  );

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd,
        ),
        takeUntilDestroyed(),
      )
      .subscribe(event => {
        this.currentUrl.set(event.urlAfterRedirects);
      });
  }
}
