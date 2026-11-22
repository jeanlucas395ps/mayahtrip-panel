import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { UsuariosApiService, type UsuarioDoApp } from '../../usuarios/usuarios-api.service';
import { ProPromocionalApiService, type PromoGravada } from '../pro-promocional-api.service';

@Component({
  selector: 'app-pro-promocional-page',
  imports: [Card, DataTable, Badge, Button],
  templateUrl: './pro-promocional-page.html',
  styleUrl: './pro-promocional-page.css',
})
export class ProPromocionalPage implements OnInit {
  private readonly api = inject(ProPromocionalApiService);
  private readonly usuariosApi = inject(UsuariosApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly concessoes = signal<PromoGravada[]>([]);
  protected readonly busca = signal('');
  protected readonly candidatos = signal<UsuarioDoApp[]>([]);
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  protected readonly colunas: ColunaTabela<PromoGravada>[] = [
    { chave: 'userName', titulo: this.i18n.t('pro.colunaUsuario') },
    { chave: 'email', titulo: this.i18n.t('pro.colunaEmail') },
    { chave: 'startsAt', titulo: this.i18n.t('pro.colunaInicio'), render: (p) => new Date(p.startsAt).toLocaleDateString() },
    { chave: 'endsAt', titulo: this.i18n.t('pro.colunaFim'), render: (p) => new Date(p.endsAt).toLocaleDateString() },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.concessoes.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  aoDigitar(valor: string): void {
    this.busca.set(valor);
    if (this.temporizador) clearTimeout(this.temporizador);
    const consulta = valor.trim();
    if (!consulta) {
      this.candidatos.set([]);
      return;
    }
    this.temporizador = setTimeout(() => {
      this.usuariosApi.listar({ q: consulta }).subscribe({ next: (lista) => this.candidatos.set(lista), error: () => {} });
    }, 280);
  }

  conceder(usuario: UsuarioDoApp): void {
    this.api.conceder(usuario.id).subscribe({
      next: () => {
        this.busca.set('');
        this.candidatos.set([]);
        this.toast.mostrar(this.i18n.t('pro.concedida'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  revogar(item: PromoGravada): void {
    this.api.revogar(item.id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('pro.revogada2'));
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
