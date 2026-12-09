import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { LogsChamadasApiService, type LogChamada, type ProvedorLog } from '../logs-chamadas-api.service';

@Component({
  selector: 'app-logs-chamadas-page',
  imports: [Card, DataTable],
  templateUrl: './logs-chamadas-page.html',
  styleUrl: './logs-chamadas-page.css',
})
export class LogsChamadasPage implements OnInit {
  private readonly api = inject(LogsChamadasApiService);
  private readonly rota = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly provedor = signal<ProvedorLog>('gpt');
  protected readonly carregando = signal(true);
  protected readonly linhas = signal<LogChamada[]>([]);
  protected readonly aberta = signal<LogChamada | null>(null);

  protected readonly colunas: ColunaTabela<LogChamada>[] = [
    { chave: 'createdAt', titulo: this.i18n.t('logsChamadas.colunaQuando'), render: (l) => new Date(l.createdAt).toLocaleString() },
    { chave: 'origin', titulo: this.i18n.t('logsChamadas.colunaOrigem') },
    { chave: 'operation', titulo: this.i18n.t('logsChamadas.colunaOperacao') },
    { chave: 'httpStatus', titulo: this.i18n.t('logsChamadas.colunaStatus'), render: (l) => l.httpStatus?.toString() ?? '—' },
    { chave: 'durationMs', titulo: this.i18n.t('logsChamadas.colunaDuracao'), render: (l) => `${l.durationMs} ms` },
  ];

  ngOnInit(): void {
    this.rota.data.subscribe((dados) => {
      const provedor = dados['provedor'] === 'google' ? 'google' : 'gpt';
      this.provedor.set(provedor);
      this.aberta.set(null);
      this.carregar(provedor);
    });
  }

  abrir(linha: LogChamada): void {
    this.aberta.set(linha);
  }

  texto(valor: unknown): string {
    if (valor == null) return '—';
    try {
      return JSON.stringify(valor, null, 2);
    } catch {
      return String(valor);
    }
  }

  private carregar(provedor: ProvedorLog): void {
    this.carregando.set(true);
    this.api.listar(provedor).subscribe({
      next: (lista) => {
        this.linhas.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }
}
