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
import { EstornoApiService, type AssinaturaElegivel } from '../estorno-api.service';

@Component({
  selector: 'app-estorno-page',
  imports: [ReactiveFormsModule, Card, DataTable, Button, FormField],
  templateUrl: './estorno-page.html',
  styleUrl: './estorno-page.css',
})
export class EstornoPage implements OnInit {
  private readonly api = inject(EstornoApiService);
  private readonly modal = inject(ModalService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly elegiveis = signal<AssinaturaElegivel[]>([]);

  protected readonly formularioJanelas = this.fb.nonNullable.group({
    trialDays: [14, [Validators.required, Validators.min(1), Validators.max(365)]],
    duplicateDays: [30, [Validators.required, Validators.min(1), Validators.max(365)]],
  });

  protected readonly colunas: ColunaTabela<AssinaturaElegivel>[] = [
    { chave: 'userName', titulo: this.i18n.t('estorno.colunaUsuario') },
    { chave: 'code', titulo: this.i18n.t('estorno.colunaPlano') },
    { chave: 'paidAt', titulo: this.i18n.t('estorno.colunaPago'), render: (a) => new Date(a.paidAt).toLocaleDateString() },
  ];

  ngOnInit(): void {
    this.carregarElegiveis();
    this.api.buscarJanelas().subscribe({
      next: (janelas) => this.formularioJanelas.setValue(janelas),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  carregarElegiveis(): void {
    this.carregando.set(true);
    this.api.listarElegiveis().subscribe({
      next: (lista) => {
        this.elegiveis.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  async estornar(item: AssinaturaElegivel, motivo: 'trial' | 'duplicate_charge'): Promise<void> {
    const confirmou = await this.modal.confirmar({
      titulo: this.i18n.t('estorno.confirmarTitulo'),
      mensagem: `${item.userName} · ${motivo === 'trial' ? this.i18n.t('estorno.motivoTrial') : this.i18n.t('estorno.motivoDuplicado')}`,
      confirmarRotulo: this.i18n.t('estorno.estornar'),
      cancelarRotulo: this.i18n.t('comum.cancelar'),
      perigo: true,
    });
    if (!confirmou) return;
    this.api.estornar(item.id, motivo).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('estorno.estornado'), { tom: 'sucesso' });
        this.carregarElegiveis();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  salvarJanelas(): void {
    if (this.formularioJanelas.invalid) {
      this.formularioJanelas.markAllAsTouched();
      return;
    }
    this.api.salvarJanelas(this.formularioJanelas.getRawValue()).subscribe({
      next: () => this.toast.mostrar(this.i18n.t('estorno.janelasSalvas'), { tom: 'sucesso' }),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
