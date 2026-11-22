import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { LogsAsaasApiService, type EventoAsaas, type LogIntegracao } from '../logs-asaas-api.service';

type Aba = 'logs' | 'eventos';

@Component({
  selector: 'app-logs-asaas-page',
  imports: [Card, DataTable, Badge],
  templateUrl: './logs-asaas-page.html',
  styleUrl: './logs-asaas-page.css',
})
export class LogsAsaasPage implements OnInit {
  private readonly api = inject(LogsAsaasApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly aba = signal<Aba>('logs');
  protected readonly carregando = signal(true);
  protected readonly logs = signal<LogIntegracao[]>([]);
  protected readonly eventos = signal<EventoAsaas[]>([]);

  protected readonly colunasLogs: ColunaTabela<LogIntegracao>[] = [
    { chave: 'provider', titulo: this.i18n.t('logs.colunaProvider') },
    { chave: 'operation', titulo: this.i18n.t('logs.colunaOperacao') },
    { chave: 'responseCode', titulo: this.i18n.t('logs.colunaCodigo'), render: (l) => l.responseCode?.toString() ?? '—' },
    { chave: 'errorMessage', titulo: this.i18n.t('logs.colunaErro'), render: (l) => l.errorMessage ?? '—' },
    { chave: 'createdAt', titulo: this.i18n.t('logs.colunaData'), render: (l) => new Date(l.createdAt).toLocaleString() },
  ];

  protected readonly colunasEventos: ColunaTabela<EventoAsaas>[] = [
    { chave: 'eventType', titulo: this.i18n.t('logs.colunaTipo') },
    { chave: 'providerEventId', titulo: this.i18n.t('logs.colunaEventoId') },
    { chave: 'createdAt', titulo: this.i18n.t('logs.colunaData'), render: (e) => new Date(e.createdAt).toLocaleString() },
  ];

  ngOnInit(): void {
    this.carregando.set(true);
    this.api.listarLogs().subscribe({
      next: (lista) => {
        this.logs.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
    this.api.listarEventos().subscribe({
      next: (lista) => this.eventos.set(lista),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  tomDoStatus(status: string): TomBadge {
    return status === 'success' ? 'sucesso' : status === 'failed' ? 'erro' : 'neutro';
  }
}
