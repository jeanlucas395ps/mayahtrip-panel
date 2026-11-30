import { Component, computed, input } from '@angular/core';
import { type NomeIcone } from '../icon/icon';

/**
 * Cada ícone de estado vazio aponta para uma das 5 ilustrações customizadas
 * em `public/illustrations/` — resolve o item em aberto do DESIGN_SYSTEM.md
 * ("ilustração de estado vazio além do ícone") sem precisar mudar nenhum
 * call-site: o nome do ícone já define o tema, só adicionamos a arte por cima.
 */
const ILUSTRACAO_POR_ICONE: Partial<Record<NomeIcone, string>> = {
  globo: 'viagem',
  pino: 'viagem',
  mala: 'viagem',
  bandeira: 'viagem',
  bolsa: 'viagem',
  usuario: 'pessoas',
  escudo: 'pessoas',
  etiqueta: 'conteudo',
  cartao: 'conteudo',
  camadas: 'conteudo',
  lista: 'conteudo',
  imagem: 'conteudo',
  conversa: 'conteudo',
  ticket: 'conteudo',
  relogio: 'atividade',
  pulso: 'atividade',
  repetir: 'atividade',
  desfazer: 'atividade',
  estrela: 'atividade',
  'estrela-preenchida': 'atividade',
};

@Component({
  selector: 'mt-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
})
export class EmptyState {
  readonly titulo = input.required<string>();
  readonly descricao = input<string | null>(null);
  /** DESIGN.md §Empty States: o cartão vazio sempre leva um ícone, nunca um círculo em branco. */
  readonly icone = input<NomeIcone>('busca');

  protected readonly urlIlustracao = computed(() => `illustrations/${ILUSTRACAO_POR_ICONE[this.icone()] ?? 'generico'}.svg`);
}
