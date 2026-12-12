import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WhatsAppLink } from '../../../../core/contact/whatsapp-link/whatsapp-link';
import { WHATSAPP_INVITE_TEXT } from '../../chatbot-content';

/** Convite para continuar pelo WhatsApp quando o limite de mensagens do chat é atingido. */
@Component({
  selector: 'app-chat-whatsapp-invite',
  imports: [WhatsAppLink],
  templateUrl: './chat-whatsapp-invite.html',
  styleUrl: './chat-whatsapp-invite.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatWhatsAppInvite {
  protected readonly inviteText = WHATSAPP_INVITE_TEXT;
}
