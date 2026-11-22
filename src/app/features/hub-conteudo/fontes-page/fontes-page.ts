import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { Spinner } from '../../../ui/spinner/spinner';
import { Toggle } from '../../../ui/toggle/toggle';
import { ToastService } from '../../../ui/toast/toast.service';
import { HubConteudoApiService, type FonteIngestao } from '../hub-conteudo-api.service';

@Component({
  selector: 'app-fontes-page',
  imports: [ReactiveFormsModule, Card, Toggle, Spinner, Button],
  templateUrl: './fontes-page.html',
  styleUrl: './fontes-page.css',
})
export class FontesPage implements OnInit {
  private readonly api = inject(HubConteudoApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly fontes = signal<FonteIngestao[]>([]);
  protected readonly formularios = new Map<string, ReturnType<typeof this.criarFormulario>>();

  private criarFormulario(fonte: FonteIngestao) {
    return this.fb.nonNullable.group({
      rateLimitPerMinute: [fonte.rateLimitPerMinute ?? 0],
      termsUrl: [fonte.termsUrl ?? ''],
      notes: [fonte.notes ?? ''],
    });
  }

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listarFontes().subscribe({
      next: (lista) => {
        this.fontes.set(lista);
        this.formularios.clear();
        for (const fonte of lista) this.formularios.set(fonte.id, this.criarFormulario(fonte));
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  formularioDe(id: string) {
    return this.formularios.get(id)!;
  }

  alternarAtiva(fonte: FonteIngestao): void {
    this.api.definirFonteAtiva(fonte.id, !fonte.isActive).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('hub.fonteAtualizada'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  salvarPolitica(fonte: FonteIngestao): void {
    const v = this.formularioDe(fonte.id).getRawValue();
    this.api.salvarPoliticaFonte(fonte.id, { rateLimitPerMinute: v.rateLimitPerMinute || undefined, termsUrl: v.termsUrl || undefined, notes: v.notes || undefined }).subscribe({
      next: () => this.toast.mostrar(this.i18n.t('hub.politicaSalva'), { tom: 'sucesso' }),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
