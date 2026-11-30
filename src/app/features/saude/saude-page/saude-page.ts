import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { NgxChartsModule, ScaleType, type Color } from '@swimlane/ngx-charts';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { Spinner } from '../../../ui/spinner/spinner';
import { ToastService } from '../../../ui/toast/toast.service';
import { SaudeApiService, type FalhaIntegracao, type IntegracaoSaude, type Saude, type StatusServico } from '../saude-api.service';

const TOM_POR_STATUS: Record<StatusServico, TomBadge> = { saudavel: 'sucesso', degradado: 'aviso', fora: 'erro' };

interface Gauge {
  rotulo: string;
  valor: number;
  resultados: { name: string; value: number }[];
}

@Component({
  selector: 'app-saude-page',
  imports: [Card, Badge, Button, Spinner, DataTable, NgxChartsModule],
  templateUrl: './saude-page.html',
  styleUrl: './saude-page.css',
})
export class SaudePage implements OnInit {
  private readonly api = inject(SaudeApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly saude = signal<Saude | null>(null);
  protected readonly erro = signal<string | null>(null);

  protected readonly esquemaGauge: Color = { name: 'saude', selectable: false, group: ScaleType.Ordinal, domain: ['#2b207f'] };

  protected readonly colunasIntegracoes: ColunaTabela<IntegracaoSaude>[] = [
    { chave: 'provider', titulo: this.i18n.t('saude.colunaProvider') },
    { chave: 'failed', titulo: this.i18n.t('saude.colunaFalhas'), alinhamento: 'end' },
    { chave: 'total', titulo: this.i18n.t('saude.colunaTotal'), alinhamento: 'end' },
  ];

  protected readonly colunasFalhas: ColunaTabela<FalhaIntegracao>[] = [
    { chave: 'provider', titulo: this.i18n.t('saude.colunaProvider') },
    { chave: 'operation', titulo: this.i18n.t('saude.colunaOperacao') },
    { chave: 'createdAt', titulo: this.i18n.t('saude.colunaQuando'), render: (f) => new Date(f.createdAt).toLocaleString() },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  tomDoStatus(status: StatusServico): TomBadge {
    return TOM_POR_STATUS[status];
  }

  rotuloDoStatus(status: StatusServico): string {
    return this.i18n.t(`saude.status${status.charAt(0).toUpperCase()}${status.slice(1)}`);
  }

  private gauge(rotulo: string, valor: number | null): Gauge | null {
    if (valor === null) return null;
    return { rotulo, valor, resultados: [{ name: rotulo, value: valor }] };
  }

  gaugesHost(): Gauge[] {
    const host = this.saude()?.host;
    if (!host) return [];
    return [
      this.gauge(this.i18n.t('saude.cpu'), host.cpu),
      this.gauge(this.i18n.t('saude.memoria'), host.memory),
      this.gauge(this.i18n.t('saude.disco'), host.disk),
    ].filter((g): g is Gauge => g !== null);
  }

  gaugesContainer(): Gauge[] {
    const host = this.saude()?.host;
    if (!host) return [];
    return [this.gauge(this.i18n.t('saude.cpu'), host.containerCpu), this.gauge(this.i18n.t('saude.memoria'), host.containerMemory)].filter(
      (g): g is Gauge => g !== null,
    );
  }

  workersLista(workers: Record<string, string>): { nome: string; status: string }[] {
    return Object.entries(workers).map(([nome, status]) => ({ nome, status }));
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.buscar().subscribe({
      next: (saude) => {
        this.saude.set(saude);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        const mensagem = mensagemDoErro(erro, this.i18n.t('comum.erroGenerico'));
        this.toast.mostrar(mensagem, { tom: 'erro' });
        this.erro.set(mensagem);
        this.carregando.set(false);
      },
    });
  }
}
