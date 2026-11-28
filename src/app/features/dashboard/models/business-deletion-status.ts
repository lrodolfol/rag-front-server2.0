/**
 * Estado da exclusão do negócio (data-model.md): *inativa* = `idle`, *confirmando* = `confirming`,
 * *em andamento* = `deleting`. *Concluída* e *com falha* são desfechos que devolvem a `idle`.
 */
export type BusinessDeletionStatus = 'idle' | 'confirming' | 'deleting';
