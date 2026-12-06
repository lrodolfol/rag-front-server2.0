import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { PricingSection } from './pricing-section';

describe('PricingSection', () => {
  let fixture: ComponentFixture<PricingSection>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PricingSection, MatIconTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PricingSection);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  it('should render the heading labelling the section', () => {
    const heading = element.querySelector('h2');
    expect(heading).not.toBeNull();
    expect(element.querySelector('section')?.getAttribute('aria-labelledby')).toBe(heading?.id);
  });

  it('should render "Planos mensais" struck through in the heading (C1)', () => {
    expect(element.querySelector('h2 s')?.textContent?.trim()).toBe('Planos mensais');
  });

  it('should announce the monthly plans as cancelled to screen readers (C2)', () => {
    expect(element.querySelector('h2 .visually-hidden')?.textContent).toContain('cancelados');
  });

  it('should render one plan card', () => {
    expect(element.querySelectorAll('app-plan-card').length).toBe(1);
  });

  it('should render the "Grátis" card right after the plan card (C5)', () => {
    const freeOffer = element.querySelector('.free-offer');
    expect(freeOffer?.textContent?.trim()).toBe('Grátis');

    const children = Array.from(element.querySelector('section.pricing')?.children ?? []).map(
      (child) => (child.matches('mat-card.free-offer') ? 'mat-card.free-offer' : child.tagName.toLowerCase()),
    );
    expect(children).toEqual(['h2', 'app-plan-card', 'mat-card.free-offer']);
  });
});
