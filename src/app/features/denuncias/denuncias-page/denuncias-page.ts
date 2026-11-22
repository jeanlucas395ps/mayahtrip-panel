import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge, type TomBadge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { DataTable, type ColunaTabela } from '../../../ui/data-table/data-table';
import { ModalService } from '../../../ui/modal/modal.service';
import { ToastService } from '../../../ui/toast/toast.service';
import { DenunciasApiService, type Denuncia, type JulgarDenunciaCorpo, type StatusDenuncia } from '../denuncias-api.service';
import { JulgarDenunciaDialog, type DadosJulgarDialog } from '../julgar-denuncia-dialog';

@Component({
  selector: 'app-denuncias-page',
  imports: [FormsModule, Card, DataTable, Badge, Button],
  templateUrl: './denuncias-page.html',
  styleUrl: './denuncias-page.css',
})
export class DenunciasPage implements OnInit {
  private readonly api = inject(DenunciasApiService);
  private readonly modal = inject(ModalService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly denuncias = signal<Denuncia[]>([]);
  protected readonly status = signal<StatusDenuncia | ''>('pending');

  protected readonly colunas: ColunaTabela<Denuncia>[] = [
    { chave: 'category', titulo: this.i18n.t('denuncias.colunaCategoria') },
    { chave: 'target', titulo: this.i18n.t('denuncias.colunaAlvo'), render: (d) => this.rotuloDoAlvo(d.target) },
    { chave: 'reporterName', titulo: this.i18n.t('denuncias.colunaDenunciante') },
    { chave: 'createdAt', titulo: this.i18n.t('denuncias.colunaData'), render: (d) => new Date(d.createdAt).toLocaleDateString() },
  ];

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar(this.status() || undefined).subscribe({
      next: (lista) => {
        this.denuncias.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  rotuloDoAlvo(alvo: Denuncia['target']): string {
    return this.i18n.t(`denuncias.alvo${alvo.charAt(0).toUpperCase()}${alvo.slice(1)}`);
  }

  tomDoStatus(status: StatusDenuncia): TomBadge {
    if (status === 'resolved') return 'erro';
    if (status === 'dismissed') return 'neutro';
    if (status === 'reviewing') return 'info';
    return 'aviso';
  }

  rotuloDoStatus(status: StatusDenuncia): string {
    return this.i18n.t(`denuncias.status${status.charAt(0).toUpperCase()}${status.slice(1)}`);
  }

  assumir(denuncia: Denuncia): void {
    this.api.assumir(denuncia.id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('denuncias.assumida'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  async julgar(denuncia: Denuncia): Promise<void> {
    const ref = this.modal.abrir<JulgarDenunciaCorpo | undefined, DadosJulgarDialog, JulgarDenunciaDialog>(JulgarDenunciaDialog, {
      data: { denuncia },
    });
    const corpo = await firstValueFrom(ref.closed);
    if (!corpo) return;
    this.api.julgar(denuncia.id, corpo).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('denuncias.julgada'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
