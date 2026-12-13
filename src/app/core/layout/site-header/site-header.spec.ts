import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ViewportScroller } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { BRAND_LOGO_PATH, BRAND_NAME } from '../../branding/brand';
import { AppPaths } from '../../routing/app-paths';
import { HeaderAction, HeaderActionId } from '../header-action';
import { NavigationItem } from '../navigation-item';
import { SiteHeader } from './site-header';

const CHATBOT_ITEMS: readonly NavigationItem[] = [
  { label: 'início', icon: 'home', path: AppPaths.home },
  { label: 'cadastrar', icon: 'add_business', path: AppPaths.registerBusiness },
];

/** A marca mostra o logo oficial decorativo (32×32) ao lado do nome, sem o ícone antigo. */
function expectOfficialBrandLogo(brand: HTMLAnchorElement): void {
  const logos = brand.querySelectorAll('img.brand-logo');
  expect(logos.length).toBe(1);
  const logo = logos[0];
  expect(logo.getAttribute('src')).toBe(BRAND_LOGO_PATH);
  expect(logo.hasAttribute('alt')).toBe(true);
  expect(logo.getAttribute('alt')).toBe('');
  expect(logo.getAttribute('width')).toBe('32');
  expect(logo.getAttribute('height')).toBe('32');
  expect(brand.querySelector('mat-icon[svgIcon="storefront"]')).toBeNull();
  expect(brand.textContent?.trim()).toBe(BRAND_NAME);
}

const LANDING_ITEMS: readonly NavigationItem[] = [
  { label: 'testar chatbot', icon: 'chat', path: AppPaths.chatbot },
  { label: 'registrar', icon: 'person_add', path: AppPaths.register },
  { label: 'login', icon: 'login', path: AppPaths.login, alwaysVisible: true },
];

const HOME_ONLY_ITEMS: readonly NavigationItem[] = [
  { label: 'início', icon: 'home', path: AppPaths.home },
];

const DASHBOARD_ITEMS: readonly NavigationItem[] = [
  { label: 'Testar Chatbot', icon: 'chat', path: AppPaths.chatbot },
  { label: 'Meus negócios', icon: 'grid_view', path: AppPaths.dashboard },
];

const SIGN_OUT: HeaderAction = { id: 'sign-out', label: 'Sair', icon: 'logout' };

describe('SiteHeader', () => {
  let fixture: ComponentFixture<SiteHeader>;
  let element: HTMLElement;
  let loader: HarnessLoader;
  let state$: BehaviorSubject<BreakpointState>;

  beforeEach(async () => {
    state$ = new BehaviorSubject<BreakpointState>({ matches: false, breakpoints: {} });
    await TestBed.configureTestingModule({
      imports: [SiteHeader, MatIconTestingModule],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: BreakpointObserver, useValue: { observe: () => state$ } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SiteHeader);
    element = fixture.nativeElement as HTMLElement;
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  async function render(
    items: readonly NavigationItem[],
    actions: readonly HeaderAction[] = [],
  ): Promise<void> {
    fixture.componentRef.setInput('navigationItems', items);
    fixture.componentRef.setInput('actions', actions);
    await fixture.whenStable();
  }

  function setCompact(matches: boolean): void {
    state$.next({ matches, breakpoints: {} });
  }

  function collectSelections(): HeaderActionId[] {
    const selected: HeaderActionId[] = [];
    fixture.componentInstance.actionSelected.subscribe((id) => selected.push(id));
    return selected;
  }

  function barLinks(): HTMLAnchorElement[] {
    return Array.from(element.querySelectorAll<HTMLAnchorElement>('a[mat-button]'));
  }

  function menuTrigger(): HTMLButtonElement | null {
    return element.querySelector<HTMLButtonElement>('button[mat-icon-button]');
  }

  function menuPanelEntries(): HTMLElement[] {
    return Array.from(
      document.querySelectorAll<HTMLElement>('.mat-mdc-menu-panel [mat-menu-item]'),
    );
  }

  function findLink(text: string): HTMLAnchorElement {
    const link = Array.from(element.querySelectorAll('a')).find((candidate) =>
      candidate.textContent?.includes(text),
    );
    if (!link) {
      throw new Error(`Link "${text}" não encontrado.`);
    }
    return link;
  }

  describe('wide layout', () => {
    it('should render the brand linking to the home page', async () => {
      await render(LANDING_ITEMS);
      const brand = findLink('recomenda eu!');
      expect(element.querySelector('header')).not.toBeNull();
      expect(brand.getAttribute('href')).toBe('/');
      expectOfficialBrandLogo(brand);
    });

    it('should scroll to the top when the brand is clicked', async () => {
      await render(LANDING_ITEMS);
      const scroller = TestBed.inject(ViewportScroller);
      const scrollSpy = vi.spyOn(scroller, 'scrollToPosition');
      findLink('recomenda eu!').click();
      expect(scrollSpy).toHaveBeenCalledWith([0, 0]);
    });

    it('should render the chatbot page items in order with icons and links', async () => {
      await render(CHATBOT_ITEMS);
      const links = barLinks();
      expect(links.map((link) => link.textContent?.trim())).toEqual(['início', 'cadastrar']);
      expect(links.map((link) => link.getAttribute('href'))).toEqual(['/', '/cadastrar-negocio']);
      expect(links[0].querySelector('mat-icon[data-mat-icon-name="home"]')).not.toBeNull();
      expect(links[1].querySelector('mat-icon[data-mat-icon-name="add_business"]')).not.toBeNull();
    });

    it('should render every landing item side by side, ignoring alwaysVisible', async () => {
      await render(LANDING_ITEMS);
      const links = barLinks();
      expect(links.map((link) => link.textContent?.trim())).toEqual([
        'testar chatbot',
        'registrar',
        'login',
      ]);
      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        '/chatbot',
        '/register',
        '/login',
      ]);
      expect(links[0].querySelector('mat-icon[data-mat-icon-name="chat"]')).not.toBeNull();
    });

    it('should not render the menu trigger', async () => {
      await render(LANDING_ITEMS, [SIGN_OUT]);
      expect(menuTrigger()).toBeNull();
      expect(await loader.getAllHarnesses(MatMenuHarness)).toEqual([]);
    });

    it('should render the actions after the last link and emit when clicked', async () => {
      await render(DASHBOARD_ITEMS, [SIGN_OUT]);
      const selected = collectSelections();
      const children = Array.from(element.querySelector('.container')?.children ?? []);
      const action = children.find((child) => child.matches('button[mat-button]'));
      const lastLink = children.filter((child) => child.matches('a[mat-button]')).at(-1);
      expect(action?.textContent?.trim()).toBe('Sair');
      expect(action?.querySelector('mat-icon[data-mat-icon-name="logout"]')).not.toBeNull();
      expect(children.indexOf(action as Element)).toBeGreaterThan(
        children.indexOf(lastLink as Element),
      );

      (action as HTMLButtonElement).click();
      expect(selected).toEqual(['sign-out']);
    });

    it('should close an open menu and restore the links when the screen widens', async () => {
      setCompact(true);
      await render(LANDING_ITEMS);
      const menu = await loader.getHarness(MatMenuHarness);
      await menu.open();
      expect(await menu.isOpen()).toBe(true);

      setCompact(false);
      await fixture.whenStable();

      expect(menuTrigger()).toBeNull();
      expect(document.querySelector('.mat-mdc-menu-panel')).toBeNull();
      expect(barLinks().map((link) => link.textContent?.trim())).toEqual([
        'testar chatbot',
        'registrar',
        'login',
      ]);
    });
  });

  describe('compact layout', () => {
    beforeEach(() => {
      setCompact(true);
    });

    it('should keep the brand linking to the home page and scrolling to the top', async () => {
      await render(LANDING_ITEMS);
      const brand = findLink('recomenda eu!');
      expect(brand.getAttribute('href')).toBe('/');
      expectOfficialBrandLogo(brand);
      const scrollSpy = vi.spyOn(TestBed.inject(ViewportScroller), 'scrollToPosition');
      brand.click();
      expect(scrollSpy).toHaveBeenCalledWith([0, 0]);
    });

    it('should show only the pinned login link and the menu trigger in the bar', async () => {
      await render(LANDING_ITEMS);
      const links = barLinks();
      expect(links.map((link) => link.textContent?.trim())).toEqual(['login']);
      expect(links[0].getAttribute('href')).toBe('/login');

      const trigger = menuTrigger();
      expect(trigger?.getAttribute('aria-label')).toBe('abrir menu');
      expect(trigger?.querySelector('mat-icon[data-mat-icon-name="menu"]')).not.toBeNull();
      expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should list the collapsed links in order with icons and destinations', async () => {
      await render(LANDING_ITEMS);
      const menu = await loader.getHarness(MatMenuHarness);
      await menu.open();

      const items = await menu.getItems();
      expect(await Promise.all(items.map((item) => item.getText()))).toEqual([
        'testar chatbot',
        'registrar',
      ]);
      const entries = menuPanelEntries();
      expect(entries.map((entry) => entry.getAttribute('href'))).toEqual(['/chatbot', '/register']);
      expect(entries[0].querySelector('mat-icon[data-mat-icon-name="chat"]')).not.toBeNull();
      expect(entries[1].querySelector('mat-icon[data-mat-icon-name="person_add"]')).not.toBeNull();
      expect(menuTrigger()?.getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the menu when an item is chosen', async () => {
      await render(LANDING_ITEMS);
      const menu = await loader.getHarness(MatMenuHarness);
      await menu.open();
      const [, register] = await menu.getItems();
      await register.click();
      expect(await menu.isOpen()).toBe(false);
    });

    it('should close the menu with Escape', async () => {
      await render(LANDING_ITEMS);
      const menu = await loader.getHarness(MatMenuHarness);
      await menu.open();
      await menu.close();
      expect(await menu.isOpen()).toBe(false);
      expect(menuTrigger()?.getAttribute('aria-expanded')).toBe('false');
    });

    it('should list the actions after the collapsed links and emit when chosen', async () => {
      await render(DASHBOARD_ITEMS, [SIGN_OUT]);
      const selected = collectSelections();
      expect(barLinks()).toEqual([]);
      const menu = await loader.getHarness(MatMenuHarness);
      await menu.open();

      const items = await menu.getItems();
      expect(await Promise.all(items.map((item) => item.getText()))).toEqual([
        'Testar Chatbot',
        'Meus negócios',
        'Sair',
      ]);
      const signOut = menuPanelEntries().at(-1);
      expect(signOut?.matches('button[mat-menu-item]')).toBe(true);
      expect(signOut?.querySelector('mat-icon[data-mat-icon-name="logout"]')).not.toBeNull();

      await items[2].click();
      expect(selected).toEqual(['sign-out']);
      expect(await menu.isOpen()).toBe(false);
    });

    it('should move a lone home link into the menu', async () => {
      await render(HOME_ONLY_ITEMS);
      expect(menuTrigger()).not.toBeNull();
      const menu = await loader.getHarness(MatMenuHarness);
      await menu.open();
      const entries = menuPanelEntries();
      expect(entries.map((entry) => entry.textContent?.trim())).toEqual(['início']);
      expect(entries[0].getAttribute('href')).toBe('/');
    });

    it('should not render the trigger when nothing is collapsed', async () => {
      await render([{ ...HOME_ONLY_ITEMS[0], alwaysVisible: true }]);
      expect(menuTrigger()).toBeNull();
      expect(barLinks().map((link) => link.textContent?.trim())).toEqual(['início']);
    });
  });
});
