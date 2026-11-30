import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { mensagemDoErro } from '../../../core/http/erro';
import { TranslationService } from '../../../core/i18n/translation.service';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { EmptyState } from '../../../ui/empty-state/empty-state';
import { Icon } from '../../../ui/icon/icon';
import { ModalService } from '../../../ui/modal/modal.service';
import { Spinner } from '../../../ui/spinner/spinner';
import { ToastService } from '../../../ui/toast/toast.service';
import {
  ComprasDaViagem,
  DocumentosDaViagem,
  ItemDaMalaDaViagem,
  MalasDaViagem,
  PainelDeGastosDaViagem,
  RoteiroDaViagem,
  Viagem,
  ViagensApiService,
} from '../viagens-api.service';

@Component({
  selector: 'app-viagem-detail-page',
  imports: [RouterLink, Card, Button, EmptyState, Badge, Icon, Spinner],
  templateUrl: './viagem-detail-page.html',
  styleUrl: './viagem-detail-page.css',
})
export class ViagemDetailPage implements OnInit {
  private readonly api = inject(ViagensApiService);
  private readonly modal = inject(ModalService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly rotaAtiva = inject(ActivatedRoute);
  protected readonly i18n = inject(TranslationService);

  protected readonly id = this.rotaAtiva.snapshot.paramMap.get('id') ?? '';
  protected readonly carregando = signal(true);
  protected readonly naoEncontrada = signal(false);
  protected readonly viagem = signal<Viagem | null>(null);
  protected readonly roteiro = signal<RoteiroDaViagem | null>(null);
  protected readonly gastos = signal<PainelDeGastosDaViagem | null>(null);
  protected readonly documentos = signal<DocumentosDaViagem | null>(null);
  protected readonly mala = signal<MalasDaViagem | null>(null);
  protected readonly compras = signal<ComprasDaViagem | null>(null);

  ngOnInit(): void {
    this.carregar();
  }

  private carregar(): void {
    this.carregando.set(true);
    this.api.ficha(this.id).subscribe({
      next: (viagem) => {
        this.viagem.set(viagem);
        this.carregarDetalhes();
      },
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 404) this.naoEncontrada.set(true);
        else this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  private carregarDetalhes(): void {
    forkJoin({
      roteiro: this.api.roteiro(this.id).pipe(catchError(() => of(null))),
      gastos: this.api.gastos(this.id).pipe(catchError(() => of(null))),
      documentos: this.api.documentos(this.id).pipe(catchError(() => of(null))),
      mala: this.api.mala(this.id).pipe(catchError(() => of(null))),
      compras: this.api.compras(this.id).pipe(catchError(() => of(null))),
    }).subscribe((resultado) => {
      this.roteiro.set(resultado.roteiro);
      this.gastos.set(resultado.gastos);
      this.documentos.set(resultado.documentos);
      this.mala.set(resultado.mala);
      this.compras.set(resultado.compras);
      this.carregando.set(false);
    });
  }

  tomDoStatus(status: string): TomBadge {
    if (status === 'happening') return 'sucesso';
    if (status === 'upcoming') return 'info';
    if (status === 'finished') return 'neutro';
    return 'aviso';
  }

  rotuloDoStatus(status: string): string {
    return this.i18n.t(`viagens.status${status.charAt(0).toUpperCase()}${status.slice(1)}`);
  }

  rotuloDoModo(modo: string): string {
    return this.i18n.t(`viagens.modo${modo.charAt(0).toUpperCase()}${modo.slice(1)}`);
  }

  alternarAtiva(): void {
    const atual = this.viagem();
    if (!atual) return;
    this.api.definirAtiva(atual.id, !atual.isActive).subscribe({
      next: () => this.viagem.set({ ...atual, isActive: !atual.isActive }),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  alternarVisibilidade(): void {
    const atual = this.viagem();
    if (!atual) return;
    const nova = atual.visibility === 'public' ? 'private' : 'public';
    this.api.definirVisibilidade(atual.id, nova).subscribe({
      next: (atualizada) => this.viagem.set(atualizada),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  async excluir(): Promise<void> {
    const atual = this.viagem();
    if (!atual) return;
    const confirmou = await this.modal.confirmar({
      titulo: this.i18n.t('viagens.confirmarExclusaoTitulo'),
      mensagem: this.i18n.t('viagens.confirmarExclusaoMensagem'),
      confirmarRotulo: this.i18n.t('comum.excluir'),
      cancelarRotulo: this.i18n.t('comum.cancelar'),
      perigo: true,
    });
    if (!confirmou) return;
    this.api.excluir(atual.id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('viagens.excluida'));
        this.router.navigate(['/viagens']);
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  formatarMinutos(minutos: number | null): string {
    if (minutos === null) return '—';
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    return horas > 0 ? `${horas}h${resto > 0 ? ` ${resto}min` : ''}` : `${minutos}min`;
  }

  formatarValor(valor: number, moeda: string): string {
    try {
      return new Intl.NumberFormat(this.i18n.locale(), { style: 'currency', currency: moeda }).format(valor);
    } catch {
      return `${moeda} ${valor.toFixed(2)}`;
    }
  }

  formatarViajantes(adultos: number, criancas: number): string {
    const base = `${adultos} ${this.i18n.t('viagens.adultos')}`;
    return criancas > 0 ? `${base}, ${criancas} ${this.i18n.t('viagens.criancas')}` : base;
  }

  contarProntos(itens: ItemDaMalaDaViagem[]): string {
    const prontos = itens.filter((item) => item.isPacked).length;
    return `${prontos}/${itens.length}`;
  }

  formatarBytes(bytes: number | null): string {
    if (bytes === null) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
