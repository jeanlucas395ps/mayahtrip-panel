import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { PagamentosApiService, type Pagamento } from '../pagamentos-api.service';

const TOM_POR_STATUS: Record<string, TomBadge> = { paid: 'sucesso', pending: 'aviso', failed: 'erro', refunded: 'neutro' };

@Component({
  selector: 'app-pagamentos-page',
  imports: [ReactiveFormsModule, Card, DataTable, Badge, Button],
  templateUrl: './pagamentos-page.html',
  styleUrl: './pagamentos-page.css',
})
export class PagamentosPage implements OnInit {
  private readonly api = inject(PagamentosApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly pagamentos = signal<Pagamento[]>([]);

  protected readonly filtros = this.fb.nonNullable.group({
    status: [''],
    email: [''],
    from: [''],
    to: [''],
  });

  protected readonly colunas: ColunaTabela<Pagamento>[] = [
    { chave: 'code', titulo: this.i18n.t('pagamentos.colunaCodigo') },
    { chave: 'email', titulo: this.i18n.t('pagamentos.colunaEmail') },
    { chave: 'amount', titulo: this.i18n.t('pagamentos.colunaValor'), render: (p) => `${p.currency} ${p.amount}`, alinhamento: 'end' },
    { chave: 'paidAt', titulo: this.i18n.t('pagamentos.colunaPago'), render: (p) => (p.paidAt ? new Date(p.paidAt).toLocaleString() : '—') },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  tomDoStatus(status: string): TomBadge {
    return TOM_POR_STATUS[status] ?? 'neutro';
  }

  carregar(): void {
    this.carregando.set(true);
    const v = this.filtros.getRawValue();
    this.api.listar({ status: v.status || undefined, email: v.email || undefined, from: v.from || undefined, to: v.to || undefined }).subscribe({
      next: (lista) => {
        this.pagamentos.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }
}
