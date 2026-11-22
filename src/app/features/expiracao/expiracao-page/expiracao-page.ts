import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { ExpiracaoApiService, type ExecucaoExpiracao } from '../expiracao-api.service';

@Component({
  selector: 'app-expiracao-page',
  imports: [Card, DataTable, Badge, Button],
  templateUrl: './expiracao-page.html',
  styleUrl: './expiracao-page.css',
})
export class ExpiracaoPage implements OnInit {
  private readonly api = inject(ExpiracaoApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly executando = signal(false);
  protected readonly execucoes = signal<ExecucaoExpiracao[]>([]);

  protected readonly colunas: ColunaTabela<ExecucaoExpiracao>[] = [
    { chave: 'jobName', titulo: this.i18n.t('expiracao.colunaJob') },
    { chave: 'startedAt', titulo: this.i18n.t('expiracao.colunaInicio'), render: (e) => new Date(e.startedAt).toLocaleString() },
    { chave: 'finishedAt', titulo: this.i18n.t('expiracao.colunaFim'), render: (e) => (e.finishedAt ? new Date(e.finishedAt).toLocaleString() : '—') },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  tomDoStatus(status: string): TomBadge {
    return status === 'success' ? 'sucesso' : status === 'failed' ? 'erro' : 'info';
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listarExecucoes().subscribe({
      next: (lista) => {
        this.execucoes.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  executarAgora(): void {
    this.executando.set(true);
    this.api.executarAgora().subscribe({
      next: (resultado) => {
        this.executando.set(false);
        this.toast.mostrar(`${this.i18n.t('expiracao.executada')} ${resultado.expired}`, { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => {
        this.executando.set(false);
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
      },
    });
  }
}
