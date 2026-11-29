import { ParamMap } from '@angular/router';
import { ConfirmationLink } from '../models/confirmation-link';

// Base64url, formato dos valores gerados pelo back-end (research R-07).
const LINK_VALUE_PATTERN = /^[A-Za-z0-9_-]+$/;

/** Dados do link, ou `null` se algum faltar ou estiver malformado (a API não é chamada, FR-003). */
export function toConfirmationLink(paramMap: ParamMap): ConfirmationLink | null {
  const clientIdentificationHash = readLinkValue(paramMap, 'clientIdentificationHash');
  const keyHash = readLinkValue(paramMap, 'keyHash');
  if (clientIdentificationHash === null || keyHash === null) {
    return null;
  }
  return { clientIdentificationHash, keyHash };
}

function readLinkValue(paramMap: ParamMap, name: keyof ConfirmationLink): string | null {
  const value = paramMap.get(name);
  return value !== null && LINK_VALUE_PATTERN.test(value) ? value : null;
}
