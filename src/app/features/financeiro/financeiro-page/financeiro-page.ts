import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxChartsModule, ScaleType, type Color } from '@swimlane/ngx-charts';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { Spinner } from '../../../ui/spinner/spinner';
import { FinanceiroApiService, type FinanceiroPainel } from '../financeiro-api.service';
import { ToastService } from '../../../ui/toast/toast.service';

const NOMES_MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

@Component({
  selector: 'app-financeiro-page',
  imports: [FormsModule, DecimalPipe, NgxChartsModule, Card, Spinner, Button],
  templateUrl: './financeiro-page.html',
  styleUrl: './financeiro-page.css',
})
export class FinanceiroPage implements OnInit {
  private readonly api = inject(FinanceiroApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly painel = signal<FinanceiroPainel | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly ano = signal(new Date().getFullYear());

  private readonly coresPorMoeda = ['#2b207f', '#e3ee8b', '#1f5388', '#d9553f'];
  private readonly coresProjecaoPorMoeda = ['#e9e6fa', '#f1f6cf', '#e2eef9', '#efa997'];

  protected readonly serieMensal = computed(() => {
    const dados = this.painel();
    if (!dados) return [];
    const porMoeda = new Map<string, { name: string; value: number; projected: boolean }[]>();
    for (const ponto of dados.months) {
      const serie = porMoeda.get(ponto.currency) ?? [];
      serie.push({ name: NOMES_MES[ponto.month - 1] ?? String(ponto.month), value: ponto.total, projected: ponto.projected ?? false });
      porMoeda.set(ponto.currency, serie);
    }
    const saida: { name: string; series: { name: string; value: number }[] }[] = [];
    for (const [currency, pontos] of porMoeda.entries()) {
      const ultimoFechadoIndice = pontos.reduce((ultimo, ponto, indice) => (!ponto.projected ? indice : ultimo), -1);
      const realizado = pontos.filter((_, indice) => indice <= ultimoFechadoIndice).map((p) => ({ name: p.name, value: p.value }));
      const projecao = pontos.filter((_, indice) => indice >= ultimoFechadoIndice).map((p) => ({ name: p.name, value: p.value }));
      saida.push({ name: currency, series: realizado });
      if (projecao.length > 1) saida.push({ name: `${currency} (${this.i18n.t('financeiro.projetado')})`, series: projecao });
    }
    return saida;
  });

  protected readonly esquema = computed((): Color => {
    const moedas = [...new Map(this.painel()?.months.map((m) => [m.currency, true]) ?? []).keys()];
    const domain: string[] = [];
    moedas.forEach((_, indice) => {
      domain.push(this.coresPorMoeda[indice % this.coresPorMoeda.length], this.coresProjecaoPorMoeda[indice % this.coresProjecaoPorMoeda.length]);
    });
    return { name: 'financeiro', selectable: true, group: ScaleType.Ordinal, domain };
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.buscar(this.ano()).subscribe({
      next: (painel) => {
        this.painel.set(painel);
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

  rotuloDoStatus(status: string): string {
    return this.i18n.t(`financeiro.status${status.charAt(0).toUpperCase()}${status.slice(1)}`);
  }
}
