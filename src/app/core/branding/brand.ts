/** Fonte única do nome do produto: grafia exata — minúsculas, um espaço, `!` final. */
export const BRAND_NAME = 'recomenda eu!';

/**
 * Fonte única do logo da marca: caminho relativo do asset em `public/`, resolvido por `<base href="/">`
 * em qualquer rota. Para trocar o logo, substitua o arquivo ou edite só esta constante.
 */
export const BRAND_LOGO_PATH = 'images/brand-logo.png';

/** Empresa dona do produto, creditada no rodapé. */
export interface OwnerCompany {
  /** Nome exibido, ex.: `TI NOS NEGÓCIOS`. */
  readonly name: string;
  /** Site institucional (`https`, sem barra final). */
  readonly websiteUrl: string;
}

/** Fonte única da empresa dona: para trocá-la, edite só esta constante. */
export const OWNER_COMPANY: OwnerCompany = {
  name: 'TI NOS NEGÓCIOS',
  websiteUrl: 'https://tinosnegocios.com.br',
};
