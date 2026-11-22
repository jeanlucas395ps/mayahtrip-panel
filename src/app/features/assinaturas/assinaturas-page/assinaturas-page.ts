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
import { AssinaturasApiService, type Assinatura } from '../assinaturas-api.service';

const TOM_POR_STATUS: Record<string, TomBadge> = { trialing: 'info', active: 'sucesso', past_due: 'aviso', cancelled: 'neutro', expired: 'erro' };

@Component({
  selector: 'app-assinaturas-page',
  imports: [ReactiveFormsModule, Card, DataTable, Badge, Button],
  templateUrl: './assinaturas-page.html',
  styleUrl: './assinaturas-page.css',
})
export class AssinaturasPage implements OnInit {
  private readonly api = inject(AssinaturasApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly assinaturas = signal<Assinatura[]>([]);

  protected readonly filtros = this.fb.nonNullable.group({
    email: [''],
    status: [''],
    plan: [''],
    cancelled: [false],
    refunded: [false],
    provider: [false],
  });

  protected readonly colunas: ColunaTabela<Assinatura>[] = [
    { chave: 'userName', titulo: this.i18n.t('assinaturas.colunaUsuario') },
    { chave: 'code', titulo: this.i18n.t('assinaturas.colunaPlano') },
    { chave: 'startedAt', titulo: this.i18n.t('assinaturas.colunaInicio'), render: (a) => new Date(a.startedAt).toLocaleDateString() },
    { chave: 'endsAt', titulo: this.i18n.t('assinaturas.colunaFim'), render: (a) => new Date(a.endsAt).toLocaleDateString() },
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
    this.api
      .listar({
        email: v.email || undefined,
        status: v.status || undefined,
        plan: v.plan || undefined,
        cancelled: v.cancelled ? 'true' : undefined,
        refunded: v.refunded ? 'true' : undefined,
        provider: v.provider ? 'true' : undefined,
      })
      .subscribe({
        next: (lista) => {
          this.assinaturas.set(lista);
          this.carregando.set(false);
        },
        error: (erro: HttpErrorResponse) => {
          this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
          this.carregando.set(false);
        },
      });
  }
}
