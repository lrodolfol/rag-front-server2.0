import { TestBed } from '@angular/core/testing';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T12:00:00'));
    await TestBed.configureTestingModule({
      imports: [SiteFooter],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(SiteFooter);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function footerText(element: HTMLElement): string {
    return (element.querySelector('footer p')?.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  it('should render the copyright with the current year and the owner company (F-1/F-2)', () => {
    expect(footerText(render())).toBe('© 2027 recomenda eu! — um projeto da TI NOS NEGÓCIOS');
  });

  it('should link the owner company to its website in a new, isolated tab (F-3/F-4)', () => {
    const link = render().querySelector<HTMLAnchorElement>('footer p a');
    expect(link?.textContent?.trim()).toBe('TI NOS NEGÓCIOS');
    expect(link?.getAttribute('href')).toBe('https://tinosnegocios.com.br');
    expect(link?.getAttribute('target')).toBe('_blank');
    const rel = link?.getAttribute('rel')?.split(/\s+/) ?? [];
    expect(rel).toContain('noopener');
    expect(rel).toContain('noreferrer');
    expect(link?.getAttribute('aria-label')).toBe('TI NOS NEGÓCIOS (abre em nova aba)');
  });

  it('should not mention the old brand nor the old slogan (F-5)', () => {
    const text = footerText(render());
    expect(text).not.toContain('AchaLocal');
    expect(text).not.toContain('diretório local com IA');
  });
});
