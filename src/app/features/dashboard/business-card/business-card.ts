import { ChangeDetectionStrategy, Component, input, output, viewChild } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AppPaths, toRouterLink } from '../../../core/routing/app-paths';
import { DELETE_ARIA_LABEL, EDIT_LABEL } from '../dashboard-content';
import { Business } from '../../../core/business/business';

@Component({
  selector: 'app-business-card',
  imports: [MatCard, MatIcon, MatButton, MatIconButton, RouterLink],
  templateUrl: './business-card.html',
  styleUrl: './business-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessCard {
  readonly business = input.required<Business>();
  /** Lixeira: a página abre a confirmação de exclusão (não navega). */
  readonly deleteRequested = output<void>();

  private readonly deleteButton = viewChild.required(MatIconButton);

  protected readonly editLabel = EDIT_LABEL;
  protected readonly deleteAriaLabel = DELETE_ARIA_LABEL;
  protected readonly editLink = toRouterLink(AppPaths.editBusiness);

  /** Foco de volta na lixeira ao fechar o diálogo com o cartão ainda exibido (FR-016). */
  focusDeleteAction(): void {
    this.deleteButton().focus('program');
  }
}
