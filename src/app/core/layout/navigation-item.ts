import { AppIconName } from '../icons/app-icon-name';

export interface NavigationItem {
  readonly label: string;
  readonly icon: AppIconName;
  readonly path: string;
  /**
   * Ausente/`false`: no celular o item fica recolhido no menu.
   * `true`: no celular o item continua visível na barra. Sem efeito no desktop.
   */
  readonly alwaysVisible?: boolean;
}
