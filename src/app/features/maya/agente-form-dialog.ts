import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../core/i18n/translation.service';
import { Button } from '../../ui/button/button';
import { FormField } from '../../ui/form-field/form-field';
import type { Agente, CorpoAgente } from './maya-api.service';

export interface DadosAgenteFormDialog {
  agente: Agente | null;
}

@Component({
  selector: 'app-agente-form-dialog',
  imports: [ReactiveFormsModule, Button, FormField],
  templateUrl: './agente-form-dialog.html',
  styleUrl: './agente-form-dialog.css',
})
export class AgenteFormDialog {
  protected readonly dados = inject<DadosAgenteFormDialog>(DIALOG_DATA);
  private readonly ref = inject(DialogRef<CorpoAgente | undefined>);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly editando = this.dados.agente !== null;

  protected readonly formulario = this.fb.nonNullable.group({
    name: [this.dados.agente?.name ?? '', Validators.required],
    provider: [this.dados.agente?.provider ?? '', Validators.required],
    modelName: [this.dados.agente?.modelName ?? '', Validators.required],
    family: [(this.dados.agente?.family as 'GPT-4' | 'GPT-5') ?? 'GPT-5', Validators.required],
    conversationType: [this.dados.agente?.conversationType ?? '', Validators.required],
    maxTokens: [this.dados.agente?.maxTokens ?? 2000, [Validators.required, Validators.min(1), Validators.max(32000)]],
    temperature: [this.dados.agente?.temperature ?? 0.7, [Validators.required, Validators.min(0), Validators.max(2)]],
    prompts: [this.dados.agente?.prompts ?? '', Validators.required],
    sortOrder: [this.dados.agente?.sortOrder ?? 0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });

  cancelar(): void {
    this.ref.close(undefined);
  }

  confirmar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.ref.close(this.formulario.getRawValue());
  }
}
