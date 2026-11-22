import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxChartsModule, ScaleType, type Color } from '@swimlane/ngx-charts';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Card } from '../../../ui/card/card';
import { Spinner } from '../../../ui/spinner/spinner';
import { FinanceiroApiService, type FinanceiroPainel } from '../financeiro-api.service';
import { ToastService } from '../../../ui/toast/toast.service';

const NOMES_MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

@Component({
  selector: 'app-financeiro-page',
  imports: [FormsModule, DecimalPipe, NgxChartsModule, Card, Spinner],
  templateUrl: './financeiro-page.html',
  styleUrl: './financeiro-page.css',
})
export class FinanceiroPage implements OnInit {
  private readonly api = inject(FinanceiroApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly painel = signal<FinanceiroPainel | null>(null);
  protected readonly ano = signal(new Date().getFullYear());

  protected readonly esquema: Color = { name: 'financeiro', selectable: true, group: ScaleType.Ordinal, domain: ['#2b207f', '#c9ff27', '#5bc0eb', '#ff8a5b'] };

  protected readonly serieMensal = computed(() => {
    const dados = this.painel();
    if (!dados) return [];
    const porMoeda = new Map<string, { name: string; value: number }[]>();
    for (const ponto of dados.months) {
      const serie = porMoeda.get(ponto.currency) ?? [];
      serie.push({ name: NOMES_MES[ponto.month - 1] ?? String(ponto.month), value: ponto.total });
      porMoeda.set(ponto.currency, serie);
    }
    return [...porMoeda.entries()].map(([currency, series]) => ({ name: currency, series }));
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.buscar(this.ano()).subscribe({
      next: (painel) => {
        this.painel.set(painel);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  rotuloDoStatus(status: string): string {
    return this.i18n.t(`financeiro.status${status.charAt(0).toUpperCase()}${status.slice(1)}`);
  }
}
