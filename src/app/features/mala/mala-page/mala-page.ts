import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from '../../../core/i18n/translation.service';
import { mensagemDoErro } from '../../../core/http/erro';
import { Badge } from '../../../ui/badge/badge';
import { Button } from '../../../ui/button/button';
import { Card } from '../../../ui/card/card';
import { EmptyState } from '../../../ui/empty-state/empty-state';
import { Icon } from '../../../ui/icon/icon';
import { Spinner } from '../../../ui/spinner/spinner';
import { ToastService } from '../../../ui/toast/toast.service';
import { MalaApiService, type CategoriaDaMala } from '../mala-api.service';

@Component({
  selector: 'app-mala-page',
  imports: [ReactiveFormsModule, Card, Badge, Button, EmptyState, Spinner, Icon],
  templateUrl: './mala-page.html',
  styleUrl: './mala-page.css',
})
export class MalaPage implements OnInit {
  private readonly api = inject(MalaApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(TranslationService);

  protected readonly carregando = signal(true);
  protected readonly categorias = this.fb.nonNullable.array<ReturnType<typeof this.criarGrupoCategoria>>([]);
  protected readonly expandidas = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.carregar();
  }

  private criarGrupoCategoria(categoria: CategoriaDaMala) {
    return this.fb.nonNullable.group({
      id: this.fb.nonNullable.control(categoria.id),
      name: this.fb.nonNullable.control(categoria.name, Validators.required),
      sortOrder: this.fb.nonNullable.control(categoria.sortOrder),
      isActive: this.fb.nonNullable.control(categoria.isActive),
      items: this.fb.nonNullable.array(categoria.items.map((item) => this.criarGrupoItem(item))),
    });
  }

  private criarGrupoItem(item: CategoriaDaMala['items'][number]) {
    return this.fb.nonNullable.group({
      id: this.fb.nonNullable.control(item.id),
      name: this.fb.nonNullable.control(item.name, Validators.required),
      description: this.fb.nonNullable.control(item.description ?? ''),
      sortOrder: this.fb.nonNullable.control(item.sortOrder),
      isDefault: this.fb.nonNullable.control(item.isDefault),
    });
  }

  private preencher(lista: CategoriaDaMala[]): void {
    this.categorias.clear();
    for (const categoria of lista) this.categorias.push(this.criarGrupoCategoria(categoria));
  }

  carregar(): void {
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.preencher(lista);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' });
        this.carregando.set(false);
      },
    });
  }

  alternarExpandida(id: string): void {
    const atual = new Set(this.expandidas());
    atual.has(id) ? atual.delete(id) : atual.add(id);
    this.expandidas.set(atual);
  }

  itensDe(categoria: ReturnType<typeof this.criarGrupoCategoria>): FormArray<ReturnType<typeof this.criarGrupoItem>> {
    return categoria.controls.items;
  }

  salvarCategoria(categoria: ReturnType<typeof this.criarGrupoCategoria>): void {
    const v = categoria.getRawValue();
    this.api.editarCategoria(v.id, { name: v.name, sortOrder: v.sortOrder, isActive: v.isActive }).subscribe({
      next: (lista) => {
        this.preencher(lista);
        this.toast.mostrar(this.i18n.t('mala.categoriaSalva'), { tom: 'sucesso' });
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }

  salvarItem(categoriaId: string, item: ReturnType<typeof this.criarGrupoItem>): void {
    const v = item.getRawValue();
    this.api.editarItem(v.id, { name: v.name, description: v.description || undefined, sortOrder: v.sortOrder, isDefault: v.isDefault, categoryId: categoriaId }).subscribe({
      next: (lista) => {
        this.preencher(lista);
        this.toast.mostrar(this.i18n.t('mala.itemSalvo'), { tom: 'sucesso' });
      },
      error: (erro: HttpErrorResponse) => this.toast.mostrar(mensagemDoErro(erro, this.i18n.t('comum.erroGenerico')), { tom: 'erro' }),
    });
  }
}
