import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { FormField } from '../../../ui/form-field/form-field';
import { Spinner } from '../../../ui/spinner/spinner';
import { Toggle } from '../../../ui/toggle/toggle';
import { ToastService } from '../../../ui/toast/toast.service';
import { AjustesApiService, type AjustePlataforma, type FlagPlataforma } from '../ajustes-api.service';

@Component({
  selector: 'app-ajustes-page',
  imports: [ReactiveFormsModule, Card, Button, FormField, Spinner, Toggle],
  templateUrl: './ajustes-page.html',
  styleUrl: './ajustes-page.css',
})
export class AjustesPage implements OnInit {
  private readonly api = inject(AjustesApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly ajustes = signal<AjustePlataforma[]>([]);
  protected readonly flags = signal<FlagPlataforma[]>([]);
  protected readonly valores = new Map<string, number>();

  protected readonly formularioFlag = this.fb.nonNullable.group({
    flagKey: ['', [Validators.required, Validators.pattern(/^[a-z0-9._-]{2,150}$/)]],
    description: [''],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listarAjustes().subscribe({
      next: (lista) => {
        this.ajustes.set(lista);
        this.valores.clear();
        for (const ajuste of lista) this.valores.set(ajuste.key, ajuste.value);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
    this.api.listarFlags().subscribe({
      next: (lista) => this.flags.set(lista),
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  valorDe(key: string): number {
    return this.valores.get(key) ?? 0;
  }

  aoMudarValor(key: string, valor: string): void {
    this.valores.set(key, Number(valor));
  }

  salvarAjuste(ajuste: AjustePlataforma): void {
    const valor = this.valorDe(ajuste.key);
    this.api.salvarAjuste(ajuste.key, valor).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('ajustes.salvo'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  criarFlag(): void {
    if (this.formularioFlag.invalid) {
      this.formularioFlag.markAllAsTouched();
      return;
    }
    const v = this.formularioFlag.getRawValue();
    this.api.criarFlag(v.flagKey, v.description || undefined).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('ajustes.flagCriada'), { tom: 'sucesso' });
        this.formularioFlag.reset({ flagKey: '', description: '' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  alternarFlag(flag: FlagPlataforma): void {
    this.api.alternarFlag(flag.id).subscribe({
      next: () => {
        this.toast.mostrar(this.i18n.t('ajustes.flagAtualizada'), { tom: 'sucesso' });
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
