import { HttpContextToken } from '@angular/common/http';

/**
 * Marca uma requisição como pública: o `authTokenInterceptor` a deixa passar sem `Authorization`
 * e sem tratamento de sessão/401, mesmo que a URL esteja sob a API de negócio (research R-03).
 */
export const PUBLIC_REQUEST = new HttpContextToken<boolean>(() => false);
