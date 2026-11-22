import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { FormField } from '../../../ui/form-field/form-field';
import { ModalService } from '../../../ui/modal/modal.service';
import { ToastService } from '../../../ui/toast/toast.service';
import { CuponsApiService, type Cupom } from '../cupons-api.service';

@Component({
  selector: 'app-cupons-page',
  imports: [ReactiveFormsModule, Card, DataTable, Button, FormField],
  templateUrl: './cupons-page.html',
  styleUrl: './cupons-page.css',
})
export class CuponsPage implements OnInit {
  private readonly api = inject(CuponsApiService);
  private readonly modal = inject(ModalService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly cupons = signal<Cupom[]>([]);
  protected readonly editandoId = signal<string | null>(null);

  protected readonly colunas: ColunaTabela<Cupom>[] = [
    { chave: 'code', titulo: this.i18n.t('cupons.colunaCodigo') },
    { chave: 'freeDays', titulo: this.i18n.t('cupons.colunaDias'), alinhamento: 'end' },
    { chave: 'validUntil', titulo: this.i18n.t('cupons.colunaValidade'), render: (c) => c.validUntil ?? '—' },
  ];

  protected readonly formulario = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    freeDays: [30, [Validators.required, Validators.min(1), Validators.max(3650)]],
    validUntil: [''],
    isActive: [true],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.cupons.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  editar(cupom: Cupom): void {
    this.editandoId.set(cupom.id);
    this.formulario.setValue({ code: cupom.code, freeDays: cupom.freeDays, validUntil: cupom.validUntil ?? '', isActive: cupom.isActive });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.formulario.reset({ code: '', freeDays: 30, validUntil: '', isActive: true });
  }

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const v = this.formulario.getRawValue();
    const corpo = { code: v.code, freeDays: v.freeDays, validUntil: v.validUntil || undefined, isActive: v.isActive };
    const id = this.editandoId();
    const pedido = id ? this.api.editar(id, corpo) : this.api.criar(corpo);
    pedido.subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('cupons.salvo'), { tom: 'sucesso' });
        this.cancelarEdicao();
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  async excluir(cupom: Cupom): Promise<void> {
    const confirmou = await this.modal.confirmar({
      titulo: this.i18n.t('cupons.excluir'),
      mensagem: cupom.code,
      confirmarRotulo: this.i18n.t('comum.excluir'),
      cancelarRotulo: this.i18n.t('comum.cancelar'),
      perigo: true,
    });
    if (!confirmou) return;
    this.api.excluir(cupom.id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('cupons.excluido'));
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
