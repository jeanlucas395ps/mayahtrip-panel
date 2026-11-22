import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ModalService } from '../../../ui/modal/modal.service';
import { ToastService } from '../../../ui/toast/toast.service';
import { AgenteFormDialog, type DadosAgenteFormDialog } from '../agente-form-dialog';
import { MayaApiService, type Agente, type CorpoAgente } from '../maya-api.service';
import { SandboxDialog } from '../sandbox-dialog';

@Component({
  selector: 'app-maya-page',
  imports: [Card, DataTable, Badge, Button],
  templateUrl: './maya-page.html',
  styleUrl: './maya-page.css',
})
export class MayaPage implements OnInit {
  private readonly api = inject(MayaApiService);
  private readonly modal = inject(ModalService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly agentes = signal<Agente[]>([]);

  protected readonly colunas: ColunaTabela<Agente>[] = [
    { chave: 'name', titulo: this.i18n.t('maya.colunaNome') },
    { chave: 'modelName', titulo: this.i18n.t('maya.colunaModelo'), render: (a) => `${a.provider} · ${a.modelName}` },
    { chave: 'conversationType', titulo: this.i18n.t('maya.colunaConversa') },
    { chave: 'sortOrder', titulo: this.i18n.t('maya.colunaOrdem'), alinhamento: 'end' },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.agentes.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  async abrirFormulario(agente: Agente | null): Promise<void> {
    const ref = this.modal.abrir<CorpoAgente | undefined, DadosAgenteFormDialog, AgenteFormDialog>(AgenteFormDialog, { data: { agente } });
    const corpo = await firstValueFrom(ref.closed);
    if (!corpo) return;
    const pedido = agente ? this.api.editar(agente.id, corpo) : this.api.criar(corpo);
    pedido.subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('maya.salvo'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  criarPadroes(): void {
    this.api.criarPadroes().subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('maya.padroesCriados'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  alternarAtivo(agente: Agente): void {
    this.api.definirAtivo(agente.id, !agente.isActive).subscribe({
      next: () => this.carregar(),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  async excluir(agente: Agente): Promise<void> {
    const confirmou = await this.modal.confirmar({
      titulo: this.i18n.t('maya.excluir'),
      mensagem: agente.name,
      confirmarRotulo: this.i18n.t('comum.excluir'),
      cancelarRotulo: this.i18n.t('comum.cancelar'),
      perigo: true,
    });
    if (!confirmou) return;
    this.api.excluir(agente.id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('maya.excluido'));
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  abrirSandbox(agente: Agente): void {
    this.modal.abrir(SandboxDialog, { data: { agente } });
  }
}
