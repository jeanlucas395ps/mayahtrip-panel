import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { comDialogo, configurar } from '../../testing/harness';
import { Avatar } from './avatar/avatar';
import { Badge } from './badge/badge';
import { Button } from './button/button';
import { Card } from './card/card';
import { DataTable, type ColunaTabela } from './data-table/data-table';
import { EmptyState } from './empty-state/empty-state';
import { FormField } from './form-field/form-field';
import { IconButton } from './icon-button/icon-button';
import { Icon, type NomeIcone } from './icon/icon';
import { ConfirmDialog } from './modal/confirm-dialog';
import { ModalService } from './modal/modal.service';
import { Pagination } from './pagination/pagination';
import { Spinner } from './spinner/spinner';
import { StatCard } from './stat-card/stat-card';
import { ToastOutlet } from './toast/toast-outlet';
import { ToastService } from './toast/toast.service';
import { Toggle } from './toggle/toggle';
import { NAV } from '../core/shell/nav.model';

@Component({
  imports: [Avatar, Badge, Button, Card, DataTable, EmptyState, FormField, IconButton, Pagination, Spinner, StatCard, Toggle],
  template: `
    <mt-avatar [nome]="nome()" />
    <mt-badge tom="sucesso">ok</mt-badge>
    <mt-button variante="perigo" tamanho="lg" [carregando]="carregando()" [largoTotal]="true">x</mt-button>
    <mt-card [semPadding]="true" [elevado]="true">c</mt-card>
    <mt-form-field rotulo="Campo" [obrigatorio]="true" [erro]="erro()" dica="dica"><input /></mt-form-field>
    <mt-icon-button rotulo="r" [ativo]="true">i</mt-icon-button>
    <mt-spinner />
    <mt-stat-card rotulo="R" [valor]="3" [tendencia]="-2" tom="roxo" />
    <mt-stat-card rotulo="R2" [valor]="3" [tendencia]="5" />
    <mt-pagination [pagina]="pagina()" [totalPaginas]="3" (anterior)="eventos.push('a')" (proxima)="eventos.push('p')" />
    <mt-toggle [ligado]="ligado()" (mudou)="eventos.push('t' + $event)" />
    <mt-data-table [colunas]="colunas" [linhas]="linhas()" [clicavel]="true" (linhaClicada)="eventos.push('l')">
      <ng-template #capaLinha let-l><b>capa{{ l.id }}</b></ng-template>
      <ng-template #acoesLinha let-l><i>acao{{ l.id }}</i></ng-template>
    </mt-data-table>
    <mt-empty-state titulo="Vazio" descricao="desc" icone="globo" />
  `,
})
class Hospedeiro {
  nome = signal('Maria da Silva');
  carregando = signal(true);
  erro = signal<string | null>('erro!');
  pagina = signal(1);
  ligado = signal(false);
  linhas = signal<{ id: number; nome: string | null }[]>([{ id: 1, nome: 'A' }, { id: 2, nome: null }]);
  eventos: string[] = [];
  colunas: ColunaTabela<{ id: number; nome: string | null }>[] = [
    { chave: 'id', titulo: 'ID', alinhamento: 'end', largura: '10px' },
    { chave: 'nome', titulo: 'Nome' },
    { chave: 'x', titulo: 'X', render: (l) => `r${l.id}` },
  ];
}

describe('kit de UI', () => {
  it('renderiza todos os componentes e reage às entradas', async () => {
    configurar();
    const fx = TestBed.createComponent(Hospedeiro);
    fx.detectChanges();
    const el = fx.nativeElement as HTMLElement;
    expect(el.querySelector('mt-avatar')?.textContent).toContain('MS');
    expect(el.querySelector('mt-badge')?.classList.contains('mt-badge--sucesso')).toBe(true);
    expect(el.querySelector('.botao--carregando')).toBeTruthy();
    expect(el.querySelector('.campo__mensagem--erro')?.textContent).toContain('erro!');
    expect(el.querySelector('.stat__tendencia--negativa')).toBeTruthy();
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.querySelector('td')?.textContent).toContain('capa1');
    expect(el.textContent).toContain('r1');
    expect(el.querySelector('mt-empty-state img')?.getAttribute('src')).toContain('viagem');

    const h = fx.componentInstance;
    h.nome.set('Joao');
    h.erro.set(null);
    h.carregando.set(false);
    h.pagina.set(2);
    fx.detectChanges();
    const botoes = el.querySelectorAll<HTMLButtonElement>('.paginacao__botao');
    botoes[0].click();
    botoes[1].click();
    el.querySelector<HTMLElement>('mt-toggle')!.click();
    el.querySelector<HTMLElement>('mt-toggle')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    el.querySelector<HTMLElement>('mt-toggle')!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    el.querySelector<HTMLElement>('tbody tr')!.click();
    el.querySelector<HTMLElement>('.tabela__td-acoes')!.click();
    expect(h.eventos).toEqual(expect.arrayContaining(['a', 'p', 'ttrue', 'l']));
    expect(h.eventos.filter((e) => e === 'l').length).toBe(1);

    h.linhas.set([]);
    fx.detectChanges();
    expect(el.querySelectorAll('mt-empty-state').length).toBe(2);
  });

  it('data-table: não clicável e carregando', () => {
    configurar();
    const fx = TestBed.createComponent(DataTable<{ a: string }>);
    fx.componentRef.setInput('colunas', [{ chave: 'a', titulo: 'A' }]);
    fx.componentRef.setInput('linhas', [{ a: 'x' }]);
    fx.detectChanges();
    const emitido = vi.fn();
    fx.componentInstance.linhaClicada.subscribe(emitido);
    fx.componentInstance.aoAcionarLinha(new Event('click'), { a: 'x' });
    expect(emitido).not.toHaveBeenCalled();
    fx.componentRef.setInput('carregando', true);
    fx.detectChanges();
    expect((fx.nativeElement as HTMLElement).querySelector('mt-spinner')).toBeTruthy();
  });

  it('toggle desabilitado não emite; avatar sem nome fica vazio', () => {
    configurar();
    const fx = TestBed.createComponent(Toggle);
    fx.componentRef.setInput('desabilitado', true);
    const emitido = vi.fn();
    fx.componentInstance.mudou.subscribe(emitido);
    fx.componentInstance.alternar();
    expect(emitido).not.toHaveBeenCalled();
    const av = TestBed.createComponent(Avatar);
    av.componentRef.setInput('nome', '   ');
    expect(av.componentInstance.iniciais()).toBe('');
  });

  it('desenha todos os ícones da navegação e os demais', () => {
    configurar();
    const nomes = new Set<NomeIcone>(NAV.flatMap((g) => g.itens.map((i) => i.icone)));
    ['curtida', 'estrela-preenchida', 'cheveron-baixo', 'cheveron-esquerda', 'menu', 'busca', 'fechar', 'sair', 'inicio'].forEach((n) => nomes.add(n as NomeIcone));
    for (const nome of nomes) {
      const fx = TestBed.createComponent(Icon);
      fx.componentRef.setInput('nome', nome);
      fx.detectChanges();
      expect((fx.nativeElement as HTMLElement).querySelector('svg')).toBeTruthy();
    }
  });
});

describe('toast', () => {
  it('mostra, executa a ação e remove', () => {
    vi.useFakeTimers();
    configurar();
    const toast = TestBed.inject(ToastService);
    const acao = vi.fn();
    toast.mostrar('Oi', { tom: 'sucesso', acaoRotulo: 'Desfazer', aoAgir: acao });
    toast.mostrar('Erro', { tom: 'erro', duracaoMs: 100 });
    toast.mostrar('Neutro');
    const fx = TestBed.createComponent(ToastOutlet);
    fx.detectChanges();
    const el = fx.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.toast').length).toBe(3);
    el.querySelector<HTMLButtonElement>('.toast__acao')!.click();
    expect(acao).toHaveBeenCalled();
    expect(toast.itens().length).toBe(2);
    vi.advanceTimersByTime(100);
    expect(toast.itens().length).toBe(1);
    vi.advanceTimersByTime(4000);
    expect(toast.itens().length).toBe(0);
    vi.useRealTimers();
  });
});

describe('modal', () => {
  it('abrir delega ao Dialog do CDK', () => {
    configurar();
    const dialog = TestBed.inject(Dialog);
    const ref = { closed: of(true) } as unknown as DialogRef<unknown, unknown>;
    const spy = vi.spyOn(dialog, 'open').mockReturnValue(ref);
    expect(TestBed.inject(ModalService).abrir(ConfirmDialog)).toBe(ref);
    expect(spy).toHaveBeenCalled();
  });

  it('confirmar resolve true só quando o diálogo fecha com true', async () => {
    configurar();
    const dialog = TestBed.inject(Dialog);
    const spy = vi.spyOn(dialog, 'open');
    spy.mockReturnValueOnce({ closed: of(true) } as never);
    const modal = TestBed.inject(ModalService);
    expect(await modal.confirmar({ titulo: 't', mensagem: 'm' })).toBe(true);
    expect(spy.mock.calls[0][1]).toMatchObject({ data: { confirmarRotulo: 'Confirmar', cancelarRotulo: 'Cancelar', perigo: false } });
    spy.mockReturnValueOnce({ closed: of(undefined) } as never);
    expect(await modal.confirmar({ titulo: 't', mensagem: 'm', perigo: true, confirmarRotulo: 'S', cancelarRotulo: 'N' })).toBe(false);
  });

  it('ConfirmDialog fecha com true/false', () => {
    const { close } = comDialogo({ titulo: 'T', mensagem: 'M', confirmarRotulo: 'S', cancelarRotulo: 'N', perigo: true });
    const fx = TestBed.createComponent(ConfirmDialog);
    fx.detectChanges();
    const botoes = (fx.nativeElement as HTMLElement).querySelectorAll('button');
    botoes[0].click();
    botoes[1].click();
    expect(close).toHaveBeenNthCalledWith(1, false);
    expect(close).toHaveBeenNthCalledWith(2, true);
  });
});
