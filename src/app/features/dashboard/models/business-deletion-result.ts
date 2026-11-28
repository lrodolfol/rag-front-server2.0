/**
 * Resultado do `DELETE` do negócio (research R-02). O 401 nunca vira resultado: o interceptor
 * redireciona para `/login` e a stream completa sem emitir. A palavra final é do `GET` de verificação.
 */
export type BusinessDeletionResult = 'deleted' | 'failed';
