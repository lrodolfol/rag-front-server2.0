import { Injectable } from '@angular/core';
import { SecretLink } from '../../../../core/routing/secret-link';

/**
 * Leva os dados do link do guard até a página, só em memória: o link é retirado do endereço e
 * nada vai para storage ou `history.state` (research R-03).
 */
@Injectable({ providedIn: 'root' })
export class PasswordResetLinkHolder {
  private link: SecretLink | null = null;

  set(link: SecretLink | null): void {
    this.link = link;
  }

  /** Devolve e apaga: cada link é consumido uma única vez. */
  take(): SecretLink | null {
    const link = this.link;
    this.link = null;
    return link;
  }
}
