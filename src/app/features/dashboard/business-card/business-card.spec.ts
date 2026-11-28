import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter, Router } from '@angular/router';
import { BusinessCard } from './business-card';

describe('BusinessCard', () => {
  let fixture: ComponentFixture<BusinessCard>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusinessCard, MatIconTestingModule],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(BusinessCard);
    element = fixture.nativeElement as HTMLElement;
  });

  async function render(name: string): Promise<void> {
    fixture.componentRef.setInput('business', { name });
    await fixture.whenStable();
  }

  it('should show the name in an h2 with the full name as title', async () => {
    await render('Padaria Pão Quente');
    const heading = element.querySelector('h2');
    expect(heading?.textContent?.trim()).toBe('Padaria Pão Quente');
    expect(heading?.getAttribute('title')).toBe('Padaria Pão Quente');
  });

  it('should show the default image icon hidden from screen readers', async () => {
    await render('Padaria');
    const icon = element.querySelector('mat-icon[data-mat-icon-name="image"]');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should link "Editar" to /dashboard/edit', async () => {
    await render('Padaria');
    const edit = Array.from(element.querySelectorAll('a')).find(
      (link) => link.textContent?.trim() === 'Editar',
    );
    expect(edit?.getAttribute('href')).toBe('/dashboard/edit');
    expect(edit?.querySelector('mat-icon[data-mat-icon-name="edit"]')).not.toBeNull();
  });

  function deleteButton(): HTMLButtonElement | null {
    return element.querySelector<HTMLButtonElement>('button[aria-label="Excluir negócio"]');
  }

  it('should render the delete action as a dialog button with an accessible label', async () => {
    await render('Padaria');
    const remove = deleteButton();
    expect(remove?.getAttribute('type')).toBe('button');
    expect(remove?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(remove?.hasAttribute('href')).toBe(false);
    expect(remove?.querySelector('mat-icon[data-mat-icon-name="delete"]')).not.toBeNull();
  });

  it('should emit deleteRequested once on click without navigating', async () => {
    await render('Padaria');
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl');
    const emitted = vi.fn();
    fixture.componentInstance.deleteRequested.subscribe(emitted);

    deleteButton()?.click();

    expect(emitted).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should focus the delete button on focusDeleteAction()', async () => {
    await render('Padaria');
    fixture.componentInstance.focusDeleteAction();
    expect(document.activeElement).toBe(deleteButton());
  });

  it('should keep a very long name on one line with ellipsis', async () => {
    const longName = 'Padaria '.repeat(60).trim();
    await render(longName);
    const heading = element.querySelector('h2');
    expect(heading?.classList).toContain('name');
    expect(heading?.getAttribute('title')).toBe(longName);
  });

  it('should render HTML in the name as plain text', async () => {
    await render('<b>Padaria</b>');
    const heading = element.querySelector('h2');
    expect(heading?.textContent?.trim()).toBe('<b>Padaria</b>');
    expect(heading?.querySelector('b')).toBeNull();
  });
});
