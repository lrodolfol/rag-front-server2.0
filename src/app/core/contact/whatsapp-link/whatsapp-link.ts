import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { BRAND_NAME } from '../../branding/brand';
import { WHATSAPP_CONTACT } from '../whatsapp-contact';

/** Link para conversar com o recomenda eu! no WhatsApp (abre em nova aba). */
@Component({
  selector: 'app-whatsapp-link',
  imports: [MatIcon],
  templateUrl: './whatsapp-link.html',
  styleUrl: './whatsapp-link.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhatsAppLink {
  protected readonly contact = WHATSAPP_CONTACT;
  protected readonly accessibleLabel = `Abrir conversa no WhatsApp do ${BRAND_NAME} ${WHATSAPP_CONTACT.displayNumber}`;
}
