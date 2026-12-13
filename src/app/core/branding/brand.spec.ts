import { BRAND_LOGO_PATH, BRAND_NAME, OWNER_COMPANY } from './brand';

describe('brand', () => {
  it('should spell the product name exactly as "recomenda eu!"', () => {
    expect(BRAND_NAME).toBe('recomenda eu!');
  });

  it('should point the brand logo to the relative public asset path', () => {
    expect(BRAND_LOGO_PATH).toBe('images/brand-logo.png');
  });

  it('should credit TI NOS NEGÓCIOS with its website', () => {
    expect(OWNER_COMPANY.name).toBe('TI NOS NEGÓCIOS');
    expect(OWNER_COMPANY.websiteUrl).toBe('https://tinosnegocios.com.br');
  });
});
