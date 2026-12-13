import { TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { BRAND_LOGO_PATH } from '../../../../core/branding/brand';
import { ASSISTANT_NAME, ASSISTANT_STATUS_TEXT } from '../../chatbot-content';
import { ChatWindowHeader } from './chat-window-header';

describe('ChatWindowHeader', () => {
  it('should render the brand logo as the assistant avatar, name and status', async () => {
    await TestBed.configureTestingModule({
      imports: [ChatWindowHeader, MatIconTestingModule],
    }).compileComponents();
    const fixture = TestBed.createComponent(ChatWindowHeader);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    const logos = element.querySelectorAll('.avatar img.avatar-logo');
    expect(logos.length).toBe(1);
    expect(logos[0].getAttribute('src')).toBe(BRAND_LOGO_PATH);
    expect(logos[0].hasAttribute('alt')).toBe(true);
    expect(logos[0].getAttribute('alt')).toBe('');
    expect(logos[0].getAttribute('width')).toBe('28');
    expect(logos[0].getAttribute('height')).toBe('28');
    expect(element.querySelector('mat-icon[svgIcon="storefront"]')).toBeNull();
    expect(element.querySelector('.name')?.textContent?.trim()).toBe(ASSISTANT_NAME);
    expect(element.querySelector('.status')?.textContent?.trim()).toBe(ASSISTANT_STATUS_TEXT);
  });
});
