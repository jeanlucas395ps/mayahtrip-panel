import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { Spinner } from '../../../ui/spinner/spinner';
import { ToastService } from '../../../ui/toast/toast.service';
import { CacheApiService, type GrupoCache } from '../cache-api.service';

@Component({
  selector: 'app-cache-page',
  imports: [Card, Badge, Button, Spinner],
  templateUrl: './cache-page.html',
  styleUrl: './cache-page.css',
})
export class CachePage implements OnInit {
  private readonly api = inject(CacheApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly grupos = signal<GrupoCache[]>([]);
  protected readonly erro = signal<string | null>(null);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.listar().subscribe({
      next: (estado) => {
        this.grupos.set(estado.groups);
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

  limpar(grupo: GrupoCache): void {
    this.api.limparGrupo(grupo.id).subscribe({
      next: (r) => {
        this.toast.mostrar(`${this.i18n.t('cache.limpo')} (${r.deleted})`, { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) =>
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  apagarChave(key: string): void {
    this.api.apagarChave(key).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('cache.chaveApagada'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) =>
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  formatarTtl(ttl: number | null): string {
    if (ttl == null) return this.i18n.t('cache.semTtl');
    if (ttl < 60) return `${ttl}s`;
    if (ttl < 3600) return `${Math.round(ttl / 60)}m`;
    return `${Math.round(ttl / 3600)}h`;
  }
}
