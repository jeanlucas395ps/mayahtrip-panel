import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { EmptyState } from '../../../ui/empty-state/empty-state';
import { Icon } from '../../../ui/icon/icon';
import { Spinner } from '../../../ui/spinner/spinner';
import { ToastService } from '../../../ui/toast/toast.service';
import { PublicacoesApiService, type FiltroPublicacao, type Publicacao } from '../publicacoes-api.service';

function removida(status: string): boolean {
  return status.toLowerCase().includes('remov');
}

@Component({
  selector: 'app-publicacoes-page',
  imports: [FormsModule, Card, Badge, Button, EmptyState, Spinner, Icon],
  templateUrl: './publicacoes-page.html',
  styleUrl: './publicacoes-page.css',
})
export class PublicacoesPage implements OnInit {
  private readonly api = inject(PublicacoesApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly publicacoes = signal<Publicacao[]>([]);
  protected readonly expandidas = signal<Set<string>>(new Set());
  protected readonly filtro: FiltroPublicacao = { q: '', from: '', to: '' };

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar(this.filtro).subscribe({
      next: (lista) => {
        this.publicacoes.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  removida = removida;

  tomDoStatus(status: string): TomBadge {
    return removida(status) ? 'erro' : 'sucesso';
  }

  rotuloDoStatus(status: string): string {
    return removida(status) ? this.i18n.t('publicacoes.removida') : this.i18n.t('publicacoes.visivel');
  }

  alternarExpandida(id: string): void {
    this.expandidas.update((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  alterarPublicacao(publicacao: Publicacao): void {
    this.api.alterarPublicacao(publicacao.id, !removida(publicacao.status)).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('publicacoes.publicacaoAlterada'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  alterarComentario(comentario: { id: string; removed: boolean }): void {
    this.api.alterarComentario(comentario.id, !comentario.removed).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('publicacoes.comentarioAlterado'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
