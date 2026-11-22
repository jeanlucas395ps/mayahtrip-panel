import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { PlanoFormDialog, type DadosPlanoFormDialog } from '../plano-form-dialog';
import { PlanosApiService, type CorpoPlano, type Plano } from '../planos-api.service';
import { ModalService } from '../../../ui/modal/modal.service';

@Component({
  selector: 'app-planos-page',
  imports: [Card, DataTable, Badge, Button],
  templateUrl: './planos-page.html',
  styleUrl: './planos-page.css',
})
export class PlanosPage implements OnInit {
  private readonly api = inject(PlanosApiService);
  private readonly modal = inject(ModalService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly planos = signal<Plano[]>([]);

  protected readonly colunas: ColunaTabela<Plano>[] = [
    { chave: 'code', titulo: this.i18n.t('planos.colunaCodigo') },
    { chave: 'name', titulo: this.i18n.t('planos.colunaNome') },
    {
      chave: 'preco',
      titulo: this.i18n.t('planos.colunaPreco'),
      render: (p) => (p.isFree ? this.i18n.t('planos.campoGratuito') : p.preco ? `${p.preco.currency} ${p.preco.amount}` : '—'),
    },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.planos.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  async abrirFormulario(plano: Plano | null): Promise<void> {
    const ref = this.modal.abrir<CorpoPlano | undefined, DadosPlanoFormDialog, PlanoFormDialog>(PlanoFormDialog, { data: { plano } });
    const corpo = await firstValueFrom(ref.closed);
    if (!corpo) return;
    const pedido = plano ? this.api.editar(plano.id, corpo) : this.api.criar(corpo);
    pedido.subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('planos.salvo'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  alternarAtivo(plano: Plano): void {
    this.api.definirAtivo(plano.id, !plano.isActive).subscribe({
      next: () => this.carregar(),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
