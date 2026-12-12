import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { ChatWhatsAppInvite } from './chat-whatsapp-invite';

describe('ChatWhatsAppInvite', () => {
  let fixture: ComponentFixture<ChatWhatsAppInvite>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatWhatsAppInvite, MatIconTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatWhatsAppInvite);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  it('should invite to continue on WhatsApp with a single link to the number', () => {
    const invite = element.querySelector('p.whatsapp-invite');
    expect(invite?.textContent).toContain('Continue suas perguntas pelo WhatsApp:');
    const links = invite?.querySelectorAll('app-whatsapp-link a.whatsapp-link') ?? [];
    expect(links.length).toBe(1);
    expect(links[0].getAttribute('href')).toBe('https://wa.me/553591743986');
  });
});
