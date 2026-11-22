import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { TranslationService } from '../../core/i18n/translation.service';
import { Button } from '../../ui/button/button';
import type { Denuncia, JulgarDenunciaCorpo } from './denuncias-api.service';

export interface DadosJulgarDialog {
  denuncia: Denuncia;
}

@Component({
  selector: 'app-julgar-denuncia-dialog',
  imports: [Button],
  templateUrl: './julgar-denuncia-dialog.html',
  styleUrl: './julgar-denuncia-dialog.css',
})
export class JulgarDenunciaDialog {
  protected readonly dados = inject<DadosJulgarDialog>(DIALOG_DATA);
  private readonly ref = inject(DialogRef<JulgarDenunciaCorpo | undefined>);
  protected readonly i18n = inject(TranslationService);

  protected readonly removerConteudo = signal(false);
  protected readonly desativarConta = signal(false);
  protected readonly motivo = signal('');

  cancelar(): void {
    this.ref.close(undefined);
  }

  resolver(decision: 'resolved' | 'dismissed'): void {
    this.ref.close({
      decision,
      removeContent: decision === 'resolved' && this.removerConteudo(),
      deactivateAccount: decision === 'resolved' && this.desativarConta(),
      reason: this.motivo().trim() || undefined,
    });
  }
}
