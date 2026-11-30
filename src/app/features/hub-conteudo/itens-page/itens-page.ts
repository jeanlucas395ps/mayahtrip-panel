import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { FormField } from '../../../ui/form-field/form-field';
import { Icon } from '../../../ui/icon/icon';
import { ToastService } from '../../../ui/toast/toast.service';
import { HubConteudoApiService, type ItemIngestao, type StatusItemIngestao, type TarefaEditorial } from '../hub-conteudo-api.service';

const TOM_POR_STATUS: Record<StatusItemIngestao, TomBadge> = {
  discovered: 'neutro',
  processing: 'info',
  ai_validated: 'info',
  pending_review: 'aviso',
  failed: 'erro',
  removal_requested: 'erro',
};

const STATUS: StatusItemIngestao[] = ['discovered', 'processing', 'ai_validated', 'pending_review', 'failed', 'removal_requested'];

@Component({
  selector: 'app-itens-page',
  imports: [ReactiveFormsModule, Card, DataTable, Badge, Button, FormField, Icon],
  templateUrl: './itens-page.html',
  styleUrl: './itens-page.css',
})
export class ItensPage implements OnInit {
  private readonly api = inject(HubConteudoApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly itens = signal<ItemIngestao[]>([]);
  protected readonly filtroStatus = signal<StatusItemIngestao | ''>('');
  protected readonly selecionado = signal<ItemIngestao | null>(null);
  protected readonly revisao = signal<TarefaEditorial | null>(null);
  protected readonly statusDisponiveis = STATUS;

  protected readonly formularioLugar = this.fb.nonNullable.group({ placeId: ['', Validators.required] });
  protected readonly formularioLicenca = this.fb.nonNullable.group({
    licenseName: ['', Validators.required],
    licenseUrl: [''],
    attribution: [''],
  });

  protected readonly colunas: ColunaTabela<ItemIngestao>[] = [
    { chave: 'title', titulo: this.i18n.t('hub.colunaTitulo') },
    { chave: 'sourceName', titulo: this.i18n.t('hub.colunaFonteItem') },
    { chave: 'placeId', titulo: this.i18n.t('hub.colunaLugar'), render: (i) => i.placeId ?? '—' },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  tomDoStatus(status: StatusItemIngestao): TomBadge {
    return TOM_POR_STATUS[status];
  }

  get itensFiltrados(): ItemIngestao[] {
    const status = this.filtroStatus();
    return status ? this.itens().filter((i) => i.status === status) : this.itens();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listarItens().subscribe({
      next: (lista) => {
        this.itens.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  abrir(item: ItemIngestao): void {
    this.selecionado.set(item);
    this.revisao.set(null);
    this.formularioLugar.reset({ placeId: item.placeId ?? '' });
    this.formularioLicenca.reset({ licenseName: '', licenseUrl: '', attribution: '' });
  }

  fechar(): void {
    this.selecionado.set(null);
  }

  mudarStatus(item: ItemIngestao, status: StatusItemIngestao): void {
    this.api.definirStatusItem(item.id, { status }).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('hub.statusAtualizado'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  vincularLugar(item: ItemIngestao): void {
    if (this.formularioLugar.invalid) {
      this.formularioLugar.markAllAsTouched();
      return;
    }
    this.api.definirLugarDoItem(item.id, this.formularioLugar.getRawValue().placeId).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('hub.lugarVinculado'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  salvarLicenca(item: ItemIngestao): void {
    if (this.formularioLicenca.invalid) {
      this.formularioLicenca.markAllAsTouched();
      return;
    }
    const v = this.formularioLicenca.getRawValue();
    this.api.definirLicencaDoItem(item.id, { licenseName: v.licenseName, licenseUrl: v.licenseUrl || undefined, attribution: v.attribution || undefined }).subscribe({
      next: () => this.toast.mostrar(this.i18n.t('hub.licencaSalva'), { tom: 'sucesso' }),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  abrirRevisao(item: ItemIngestao): void {
    this.api.abrirRevisao(item.id).subscribe({
      next: (res) => this.revisao.set({ id: res.id, status: 'open', ingestionItemId: item.id, decision: null, publicationId: null }),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  decidir(decision: 'approved' | 'rejected' | 'edited' | 'escalated'): void {
    const revisao = this.revisao();
    if (!revisao) return;
    this.api.decidirRevisao(revisao.id, decision).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('hub.decisaoRegistrada'), { tom: 'sucesso' });
        this.revisao.set(null);
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
