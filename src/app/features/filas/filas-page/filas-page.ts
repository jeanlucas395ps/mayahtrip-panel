import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { Spinner } from '../../../ui/spinner/spinner';
import { ToastService } from '../../../ui/toast/toast.service';
import { FilasApiService, type EstadoFilas, type NomeFila } from '../filas-api.service';

const FILAS: NomeFila[] = ['itinerary', 'notification', 'ingestion'];

@Component({
  selector: 'app-filas-page',
  imports: [DatePipe, Card, Badge, Button, Spinner],
  templateUrl: './filas-page.html',
  styleUrl: './filas-page.css',
})
export class FilasPage implements OnInit {
  private readonly api = inject(FilasApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly estado = signal<EstadoFilas | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly filas = FILAS;

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.buscar().subscribe({
      next: (estado) => {
        this.estado.set(estado);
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

  limpar(fila: NomeFila, scope: 'pending' | 'processing'): void {
    this.api.limpar(fila, scope).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('filas.limpa'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  reenviarFalhos(fila: NomeFila): void {
    this.api.reenviarFalhos(fila).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('filas.reenviados'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  esvaziarFalhos(fila: NomeFila): void {
    this.api.esvaziarFalhos(fila).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('filas.esvaziada'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  reenviarJob(fila: NomeFila, id: string): void {
    this.api.reenviarJob(fila, id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('filas.jobReenviado'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  excluirJob(fila: NomeFila, id: string): void {
    this.api.excluirJob(fila, id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('filas.jobExcluido'));
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  falharJob(id: string): void {
    this.api.falharJobDeItinerario(id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('filas.jobFalhou'));
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
