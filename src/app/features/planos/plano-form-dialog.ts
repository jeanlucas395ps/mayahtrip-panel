import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../core/i18n/translation.service';
import { Button } from '../../ui/button/button';
import { FormField } from '../../ui/form-field/form-field';
import { Icon } from '../../ui/icon/icon';
import type { CorpoPlano, Plano } from './planos-api.service';

export interface DadosPlanoFormDialog {
  plano: Plano | null;
}

@Component({
  selector: 'app-plano-form-dialog',
  imports: [ReactiveFormsModule, Button, FormField, Icon],
  templateUrl: './plano-form-dialog.html',
  styleUrl: './plano-form-dialog.css',
})
export class PlanoFormDialog {
  protected readonly dados = inject<DadosPlanoFormDialog>(DIALOG_DATA);
  private readonly ref = inject(DialogRef<CorpoPlano | undefined>);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly editando = this.dados.plano !== null;

  protected readonly formulario = this.fb.nonNullable.group({
    code: [this.dados.plano?.code ?? '', [Validators.required, Validators.maxLength(40)]],
    name: [this.dados.plano?.name ?? '', [Validators.required, Validators.maxLength(120)]],
    description: [this.dados.plano?.description ?? ''],
    isFree: [this.dados.plano?.isFree ?? false],
    currency: [this.dados.plano?.preco?.currency ?? 'BRL'],
    billingPeriod: [(this.dados.plano?.preco?.billingPeriod as 'monthly' | 'yearly') ?? 'monthly'],
    amount: [this.dados.plano?.preco?.amount ?? 0],
    durationDays: [this.dados.plano?.preco?.durationDays ?? 30],
    features: this.fb.nonNullable.array(
      (this.dados.plano?.features ?? []).map((f) => this.fb.nonNullable.group({ key: [f.key], value: [f.value] })),
    ),
  });

  adicionarFeature(): void {
    this.formulario.controls.features.push(this.fb.nonNullable.group({ key: [''], value: [''] }));
  }

  removerFeature(indice: number): void {
    this.formulario.controls.features.removeAt(indice);
  }

  cancelar(): void {
    this.ref.close(undefined);
  }

  confirmar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const v = this.formulario.getRawValue();
    const corpo: CorpoPlano = {
      code: v.code,
      name: v.name,
      description: v.description || undefined,
      isFree: v.isFree,
      currency: v.isFree ? undefined : v.currency,
      billingPeriod: v.isFree ? 'free' : v.billingPeriod,
      amount: v.isFree ? undefined : v.amount,
      durationDays: v.durationDays,
      features: v.features.filter((f) => f.key.trim()),
    };
    this.ref.close(corpo);
  }
}
