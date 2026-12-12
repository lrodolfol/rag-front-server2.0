import { AppIconName } from '../icons/app-icon-name';

export type HeaderActionId = 'sign-out';

/** Ação do cabeçalho: botão na barra (desktop) ou item do menu (celular). */
export interface HeaderAction {
  readonly id: HeaderActionId;
  readonly label: string;
  readonly icon: AppIconName;
}
