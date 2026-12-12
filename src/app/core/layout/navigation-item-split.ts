import { NavigationItem } from './navigation-item';

export interface NavigationItemSplit {
  /** Itens que ficam na barra no celular (`alwaysVisible: true`). */
  readonly pinned: readonly NavigationItem[];
  /** Itens recolhidos no menu no celular. */
  readonly collapsed: readonly NavigationItem[];
}

/** Separa os itens fixos dos recolhidos, preservando a ordem original. */
export function splitNavigationItems(items: readonly NavigationItem[]): NavigationItemSplit {
  return {
    pinned: items.filter((item) => item.alwaysVisible === true),
    collapsed: items.filter((item) => item.alwaysVisible !== true),
  };
}
