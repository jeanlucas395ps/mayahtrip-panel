import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ToastService } from '../../../ui/toast/toast.service';
import { FiltroViagem, ViagensApiService, type Viagem } from '../viagens-api.service';

@Component({
  selector: 'app-viagens-page',
  imports: [FormsModule, Card, DataTable, Badge, Button],
  templateUrl: './viagens-page.html',
  styleUrl: './viagens-page.css',
})
export class ViagensPage implements OnInit {
  private readonly api = inject(ViagensApiService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly viagens = signal<Viagem[]>([]);

  protected readonly filtro: FiltroViagem = { q: '', owner: '', destination: '', status: '', startMode: '', from: '', to: '' };
  protected readonly soAtivas = signal(false);
  protected readonly soPublicas = signal(false);

  protected readonly colunas: ColunaTabela<Viagem>[] = [
    { chave: 'title', titulo: this.i18n.t('viagens.colunaTitulo') },
    { chave: 'ownerName', titulo: this.i18n.t('viagens.colunaDono') },
    { chave: 'destinations', titulo: this.i18n.t('viagens.colunaDestinos'), render: (v) => v.destinations.join(', ') },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    const filtro: FiltroViagem = { ...this.filtro };
    if (this.soAtivas()) filtro.active = 'true';
    if (this.soPublicas()) filtro.visibility = 'public';
    this.api.listar(filtro).subscribe({
      next: (lista) => {
        this.viagens.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  abrirFicha(viagem: Viagem): void {
    this.router.navigate(['/viagens', viagem.id]);
  }

  tomDoStatus(status: string): TomBadge {
    if (status === 'happening') return 'sucesso';
    if (status === 'upcoming') return 'info';
    if (status === 'finished') return 'neutro';
    return 'aviso';
  }

  rotuloDoStatus(status: string): string {
    const chave = `viagens.status${status.charAt(0).toUpperCase()}${status.slice(1)}`;
    return this.i18n.t(chave);
  }
}
