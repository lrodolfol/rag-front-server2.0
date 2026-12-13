import { toWhatsAppContact, WHATSAPP_CONTACT } from './whatsapp-contact';

describe('toWhatsAppContact', () => {
  it('should format a 10-digit number and build the wa.me link', () => {
    expect(toWhatsAppContact('55', '3591743986')).toEqual({
      countryCode: '55',
      nationalNumber: '3591743986',
      displayNumber: '(35) 9174-3986',
      chatLink: 'https://wa.me/553591743986',
    });
  });

  it('should format an 11-digit number and build the wa.me link', () => {
    const contact = toWhatsAppContact('55', '35991743986');
    expect(contact.displayNumber).toBe('(35) 99174-3986');
    expect(contact.chatLink).toBe('https://wa.me/5535991743986');
  });
});

describe('WHATSAPP_CONTACT', () => {
  it('should expose the recomenda eu! number and its derived values', () => {
    expect(WHATSAPP_CONTACT).toEqual({
      countryCode: '55',
      nationalNumber: '3591743986',
      displayNumber: '(35) 9174-3986',
      chatLink: 'https://wa.me/553591743986',
    });
  });
});
