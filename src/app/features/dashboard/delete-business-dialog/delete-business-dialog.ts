import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { filter, merge } from 'rxjs';
import {
  DELETE_DIALOG_CANCEL_LABEL,
  DELETE_DIALOG_CONFIRM_LABEL,
  DELETE_DIALOG_TITLE,
  DELETE_DIALOG_WARNING,
  DELETE_IN_PROGRESS_TEXT,
} from '../dashboard-content';
import { DashboardStore } from '../state/dashboard.store';

export interface DeleteBusinessDialogData {
  readonly businessName: string;
}

/** `id` do título, usado no `ariaLabelledBy` com que a página abre o diálogo. */
export const DELETE_BUSINESS_DIALOG_TITLE_ID = 'delete-business-dialog-title';

/**
 * Confirmação da exclusão (contracts/business-deletion-ui.md). Só apresenta e repassa intenções ao
 * `DashboardStore` da página: quem decide se valem é o store, e quem fecha o diálogo é a página.
 */
@Component({
  selector: 'app-delete-business-dialog',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatButton, MatProgressSpinner],
  templateUrl: './delete-business-dialog.html',
  styleUrl: './delete-business-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteBusinessDialog {
  private readonly store = inject(DashboardStore);
  private readonly data = inject<DeleteBusinessDialogData>(MAT_DIALOG_DATA);

  protected readonly isDeleting = computed(() => this.store.deletionStatus() === 'deleting');
  protected readonly titleId = DELETE_BUSINESS_DIALOG_TITLE_ID;
  protected readonly title = DELETE_DIALOG_TITLE(this.data.businessName);
  protected readonly warning = DELETE_DIALOG_WARNING;
  protected readonly cancelLabel = DELETE_DIALOG_CANCEL_LABEL;
  protected readonly confirmLabel = DELETE_DIALOG_CONFIRM_LABEL;
  protected readonly inProgressText = DELETE_IN_PROGRESS_TEXT;

  constructor() {
    // Aberto com `disableClose`: Esc e clique fora valem como "Cancelar" (o store ignora em `deleting`).
    const dialogRef = inject(MatDialogRef);
    const escape = dialogRef.keydownEvents().pipe(filter((event) => event.key === 'Escape'));
    merge(dialogRef.backdropClick(), escape)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.cancel());
  }

  protected cancel(): void {
    this.store.cancelDeletion();
  }

  protected confirm(): void {
    this.store.confirmDeletion();
  }
}
