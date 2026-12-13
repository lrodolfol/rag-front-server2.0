import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { WhatsAppLink } from './whatsapp-link';

describe('WhatsAppLink', () => {
  let fixture: ComponentFixture<WhatsAppLink>;
  let link: HTMLAnchorElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsAppLink, MatIconTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(WhatsAppLink);
    await fixture.whenStable();
    link = (fixture.nativeElement as HTMLElement).querySelector('a.whatsapp-link')!;
  });

  it('should link to the WhatsApp chat in a new tab, safely', () => {
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toBe('https://wa.me/553591743986');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should describe the link for assistive technologies', () => {
    expect(link.getAttribute('aria-label')).toBe(
      'Abrir conversa no WhatsApp do recomenda eu! (35) 9174-3986',
    );
  });

  it('should show the formatted number as text and a decorative icon', () => {
    expect(link.querySelector('span')?.textContent?.trim()).toBe('(35) 9174-3986');
    const icon = link.querySelector('mat-icon');
    expect(icon?.getAttribute('svgIcon')).toBe('chat');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
  });
});
