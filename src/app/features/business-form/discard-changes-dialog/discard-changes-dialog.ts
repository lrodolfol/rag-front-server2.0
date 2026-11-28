import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { DISCARD_DIALOG_CONFIRM, DISCARD_DIALOG_KEEP_EDITING } from '../business-form-content';

export interface DiscardChangesDialogData {
  /** Pergunta de cada tela ("Descartar os dados preenchidos?" / "Descartar as alterações?"). */
  readonly title: string;
}

/** `id` do título, usado no `ariaLabelledBy` com que o formulário abre o diálogo. */
export const DISCARD_CHANGES_DIALOG_TITLE_ID = 'discard-changes-dialog-title';

/** Confirmação de descarte do "← Voltar": fecha com `true` só em "Descartar". */
@Component({
  selector: 'app-discard-changes-dialog',
  imports: [MatDialogModule, MatButton],
  templateUrl: './discard-changes-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiscardChangesDialog {
  private readonly data = inject<DiscardChangesDialogData>(MAT_DIALOG_DATA);

  protected readonly titleId = DISCARD_CHANGES_DIALOG_TITLE_ID;
  protected readonly title = this.data.title;
  protected readonly keepEditingLabel = DISCARD_DIALOG_KEEP_EDITING;
  protected readonly confirmLabel = DISCARD_DIALOG_CONFIRM;
}
