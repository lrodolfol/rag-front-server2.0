import { ParamMap } from '@angular/router';
import { SecretLink } from './secret-link';

// Base64url, formato dos valores gerados pelo back-end (research R-07).
const LINK_VALUE_PATTERN = /^[A-Za-z0-9_-]+$/;

/** Dados do link, ou `null` se algum faltar ou estiver malformado (a API não é chamada). */
export function toSecretLink(paramMap: ParamMap): SecretLink | null {
  const clientIdentificationHash = readLinkValue(paramMap, 'clientIdentificationHash');
  const keyHash = readLinkValue(paramMap, 'keyHash');
  if (clientIdentificationHash === null || keyHash === null) {
    return null;
  }
  return { clientIdentificationHash, keyHash };
}

function readLinkValue(paramMap: ParamMap, name: keyof SecretLink): string | null {
  const value = paramMap.get(name);
  return value !== null && LINK_VALUE_PATTERN.test(value) ? value : null;
}
