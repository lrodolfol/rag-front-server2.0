import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { BusinessDeletionStatus } from '../models/business-deletion-status';
import { DashboardStore } from '../state/dashboard.store';
import {
  DELETE_BUSINESS_DIALOG_TITLE_ID,
  DeleteBusinessDialog,
  DeleteBusinessDialogData,
} from './delete-business-dialog';

describe('DeleteBusinessDialog', () => {
  let store: {
    deletionStatus: ReturnType<typeof signal<BusinessDeletionStatus>>;
    confirmDeletion: ReturnType<typeof vi.fn>;
    cancelDeletion: ReturnType<typeof vi.fn>;
  };
  let dialogRef: MatDialogRef<DeleteBusinessDialog>;
  let close: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    store = {
      deletionStatus: signal<BusinessDeletionStatus>('confirming'),
      confirmDeletion: vi.fn(),
      cancelDeletion: vi.fn(),
    };
    TestBed.configureTestingModule({});
    const injector = Injector.create({
      providers: [{ provide: DashboardStore, useValue: store }],
      parent: TestBed.inject(Injector),
    });
    dialogRef = TestBed.inject(MatDialog).open<DeleteBusinessDialog, DeleteBusinessDialogData>(
      DeleteBusinessDialog,
      {
        data: { businessName: 'Padaria do Zé' },
        injector,
        disableClose: true,
        ariaLabelledBy: DELETE_BUSINESS_DIALOG_TITLE_ID,
      },
    );
    close = vi.spyOn(dialogRef, 'close');
    TestBed.tick();
  });

  afterEach(() => {
    close.mockRestore();
    TestBed.inject(MatDialog).closeAll();
  });

  function overlay(): HTMLElement {
    return document.querySelector('.cdk-overlay-container') as HTMLElement;
  }

  function button(text: string): HTMLButtonElement | undefined {
    return Array.from(overlay().querySelectorAll<HTMLButtonElement>('button')).find(
      (candidate) => candidate.textContent?.trim() === text,
    );
  }

  function content(): HTMLElement | null {
    return overlay().querySelector('mat-dialog-content');
  }

  function setStatus(status: BusinessDeletionStatus): void {
    store.deletionStatus.set(status);
    TestBed.tick();
  }

  function pressKey(key: string): void {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  }

  describe('confirming', () => {
    it('should show the title with the business name as the labelled heading', () => {
      const title = overlay().querySelector('h2');
      expect(title?.textContent?.trim()).toBe('Remover o negócio "Padaria do Zé"?');
      expect(title?.id).toBe(DELETE_BUSINESS_DIALOG_TITLE_ID);
      expect(overlay().querySelector('[role="dialog"]')?.getAttribute('aria-labelledby')).toBe(
        DELETE_BUSINESS_DIALOG_TITLE_ID,
      );
    });

    it('should warn that the action cannot be undone', () => {
      expect(content()?.textContent?.trim()).toBe('Esta ação não pode ser desfeita.');
      expect(content()?.getAttribute('aria-busy')).toBe('false');
    });

    it('should give the initial focus to "Cancelar" and enable both buttons', () => {
      expect(button('Cancelar')?.hasAttribute('cdkfocusinitial')).toBe(true);
      expect(button('Cancelar')?.disabled).toBe(false);
      expect(button('Remover')?.disabled).toBe(false);
      expect(overlay().querySelector('mat-progress-spinner')).toBeNull();
    });

    it('should call confirmDeletion() once on "Remover" without closing itself', () => {
      button('Remover')?.click();
      expect(store.confirmDeletion).toHaveBeenCalledTimes(1);
      expect(store.cancelDeletion).not.toHaveBeenCalled();
      expect(close).not.toHaveBeenCalled();
    });

    it('should call cancelDeletion() on "Cancelar" without closing itself', () => {
      button('Cancelar')?.click();
      expect(store.cancelDeletion).toHaveBeenCalledTimes(1);
      expect(close).not.toHaveBeenCalled();
    });

    it('should call cancelDeletion() on Escape', () => {
      pressKey('Escape');
      expect(store.cancelDeletion).toHaveBeenCalledTimes(1);
      expect(close).not.toHaveBeenCalled();
    });

    it('should call cancelDeletion() on a backdrop click', () => {
      overlay().querySelector<HTMLElement>('.cdk-overlay-backdrop')?.click();
      expect(store.cancelDeletion).toHaveBeenCalledTimes(1);
      expect(close).not.toHaveBeenCalled();
    });

    it('should ignore other keys', () => {
      pressKey('Enter');
      pressKey('a');
      expect(store.cancelDeletion).not.toHaveBeenCalled();
    });
  });

  describe('deleting', () => {
    beforeEach(() => setStatus('deleting'));

    it('should disable both buttons and show the spinner with the hidden progress text', () => {
      expect(button('Cancelar')?.disabled).toBe(true);
      expect(button('Remover')?.disabled).toBe(true);
      const spinner = button('Remover')?.querySelector('mat-progress-spinner');
      expect(spinner?.getAttribute('aria-hidden')).toBe('true');
      expect(content()?.querySelector('.visually-hidden')?.textContent?.trim()).toBe(
        'Removendo negócio',
      );
      expect(content()?.getAttribute('aria-busy')).toBe('true');
    });

    it('should drop the initial focus mark from the disabled "Cancelar"', () => {
      expect(button('Cancelar')?.hasAttribute('cdkfocusinitial')).toBe(false);
    });

    it('should never close itself', () => {
      pressKey('Escape');
      overlay().querySelector<HTMLElement>('.cdk-overlay-backdrop')?.click();
      expect(close).not.toHaveBeenCalled();
    });

    it('should go back to the confirming look when the store returns to confirming', () => {
      setStatus('confirming');
      expect(button('Remover')?.disabled).toBe(false);
      expect(overlay().querySelector('mat-progress-spinner')).toBeNull();
    });
  });
});
