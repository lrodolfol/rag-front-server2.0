import { PasswordResetLinkHolder } from './password-reset-link.holder';

describe('PasswordResetLinkHolder', () => {
  const link = { clientIdentificationHash: 'client', keyHash: 'key' };

  it('should start empty', () => {
    expect(new PasswordResetLinkHolder().take()).toBeNull();
  });

  it('should hand the link over only once', () => {
    const holder = new PasswordResetLinkHolder();
    holder.set(link);

    expect(holder.take()).toEqual(link);
    expect(holder.take()).toBeNull();
  });

  it('should drop a previous link when set to null', () => {
    const holder = new PasswordResetLinkHolder();
    holder.set(link);
    holder.set(null);

    expect(holder.take()).toBeNull();
  });
});
