import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Card } from '../../../ui/card/card';
import { Spinner } from '../../../ui/spinner/spinner';
import { Toggle } from '../../../ui/toggle/toggle';
import { ToastService } from '../../../ui/toast/toast.service';
import { MetodosPagamentoApiService, type MetodoPagamentoStatus } from '../metodos-pagamento-api.service';

@Component({
  selector: 'app-metodos-pagamento-page',
  imports: [Card, Toggle, Spinner],
  templateUrl: './metodos-pagamento-page.html',
  styleUrl: './metodos-pagamento-page.css',
})
export class MetodosPagamentoPage implements OnInit {
  private readonly api = inject(MetodosPagamentoApiService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly metodos = signal<MetodoPagamentoStatus[]>([]);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.metodos.set(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  alternar(item: MetodoPagamentoStatus): void {
    this.api.definir(item.method, !item.isEnabled).subscribe({
      next: (lista) => {
        this.metodos.set(lista);
        this.toast.mostrar(this.i18n.t('metodos.atualizado'), { tom: 'sucesso' });
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
