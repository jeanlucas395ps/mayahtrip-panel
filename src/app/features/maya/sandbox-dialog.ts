import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../core/i18n/translation.service';
import { mensagemDoErro } from '../../core/http/erro';
import { Button } from '../../ui/button/button';
import { FormField } from '../../ui/form-field/form-field';
import { Spinner } from '../../ui/spinner/spinner';
import { MayaApiService, type Agente } from './maya-api.service';

export interface DadosSandboxDialog {
  agente: Agente;
}

@Component({
  selector: 'app-sandbox-dialog',
  imports: [ReactiveFormsModule, Button, FormField, Spinner],
  templateUrl: './sandbox-dialog.html',
  styleUrl: './sandbox-dialog.css',
})
export class SandboxDialog {
  protected readonly dados = inject<DadosSandboxDialog>(DIALOG_DATA);
  private readonly ref = inject(DialogRef<void>);
  private readonly api = inject(MayaApiService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly enviando = signal(false);
  protected readonly resposta = signal<string | null>(null);
  protected readonly erro = signal<string | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    question: ['', Validators.required],
  });

  fechar(): void {
    this.ref.close();
  }

  perguntar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.erro.set(null);
    this.api.testarNoSandbox(this.dados.agente.id, this.formulario.getRawValue().question).subscribe({
      next: (res) => {
        this.enviando.set(false);
        this.resposta.set(res.answer);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.erro.set(mensagemDoErro(e, this.i18n.t('comum.erroGenerico')));
      },
    });
  }
}
