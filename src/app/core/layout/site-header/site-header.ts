import { BreakpointObserver } from '@angular/cdk/layout';
import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { BRAND_LOGO_PATH, BRAND_NAME } from '../../branding/brand';
import { AppPaths, toRouterLink } from '../../routing/app-paths';
import { HeaderAction, HeaderActionId } from '../header-action';
import { NavigationItem } from '../navigation-item';
import { splitNavigationItems } from '../navigation-item-split';

/** Abaixo de 600 px o cabeçalho usa o layout de celular (menu recolhido). */
const COMPACT_HEADER_QUERY = '(max-width: 599.98px)';

@Component({
  selector: 'app-site-header',
  imports: [
    MatToolbar,
    MatButton,
    MatIconButton,
    MatIcon,
    MatDivider,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    RouterLink,
  ],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  protected readonly brandName = BRAND_NAME;
  protected readonly brandLogoPath = BRAND_LOGO_PATH;
  private readonly viewportScroller = inject(ViewportScroller);
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly navigationItems = input.required<readonly NavigationItem[]>();
  readonly actions = input<readonly HeaderAction[]>([]);
  readonly actionSelected = output<HeaderActionId>();

  protected readonly isCompact = toSignal(
    this.breakpointObserver.observe(COMPACT_HEADER_QUERY).pipe(map((state) => state.matches)),
    { initialValue: false },
  );
  protected readonly split = computed(() => splitNavigationItems(this.navigationItems()));
  protected readonly hasCollapsedEntries = computed(
    () => this.split().collapsed.length + this.actions().length > 0,
  );

  protected readonly menuButtonLabel = 'abrir menu';
  protected readonly homeLink = toRouterLink(AppPaths.home);
  protected readonly toRouterLink = toRouterLink;

  protected scrollToTop(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }
}
