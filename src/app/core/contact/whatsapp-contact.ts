import { formatPhone } from '../forms/phone-mask';

/** Número de WhatsApp que recebe as perguntas, com os valores exibidos derivados dele. */
export interface WhatsAppContact {
  /** Código do país, só dígitos (ex.: `55`). */
  readonly countryCode: string;
  /** DDD (2) + número (8 ou 9), só dígitos: 10 ou 11 dígitos. */
  readonly nationalNumber: string;
  /** Número formatado para exibição, ex.: `(35) 9174-3986`. */
  readonly displayNumber: string;
  /** Link `wa.me` sem `+`, espaços ou mensagem pré-preenchida. */
  readonly chatLink: string;
}

export function toWhatsAppContact(countryCode: string, nationalNumber: string): WhatsAppContact {
  return {
    countryCode,
    nationalNumber,
    displayNumber: formatPhone(nationalNumber),
    chatLink: `https://wa.me/${countryCode}${nationalNumber}`,
  };
}

/** Fonte única do número (FR-004): para trocá-lo, edite só esta constante. */
export const WHATSAPP_CONTACT: WhatsAppContact = toWhatsAppContact('55', '3591743986');
