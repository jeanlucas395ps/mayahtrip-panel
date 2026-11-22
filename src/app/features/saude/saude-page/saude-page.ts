import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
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

@Component({
  selector: 'app-saude-page',
  imports: [Card, Badge, Button, Spinner, DataTable],
  templateUrl: './saude-page.html',
  styleUrl: './saude-page.css',
})
export class SaudePage implements OnInit {
  private readonly api = inject(SaudeApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly saude = signal<Saude | null>(null);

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

  carregar(): void {
    this.carregando.set(true);
    this.api.buscar().subscribe({
      next: (saude) => {
        this.saude.set(saude);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }
}
