import type { Locale } from '../locale.model';

/** `PANEL/14-metodos-pagamento.md`. */
export const DICIONARIO_METODOS_PAGAMENTO: Record<Locale, Record<string, string>> = {
  'pt-BR': {
    'metodos.titulo': 'Métodos de pagamento',
    'metodos.subtitulo': 'Formas de pagamento disponíveis para os usuários.',
    'metodos.credit_card': 'Cartão de crédito',
    'metodos.boleto': 'Boleto',
    'metodos.pix': 'Pix',
    'metodos.ativado': 'Ativado',
    'metodos.desativado': 'Desativado',
    'metodos.atualizado': 'Método atualizado.',
    'metodos.ultimoAtivo': 'É preciso manter ao menos um método ativo.',
  },
  en: {
    'metodos.titulo': 'Payment methods',
    'metodos.subtitulo': 'Payment methods available to users.',
    'metodos.credit_card': 'Credit card',
    'metodos.boleto': 'Boleto',
    'metodos.pix': 'Pix',
    'metodos.ativado': 'Enabled',
    'metodos.desativado': 'Disabled',
    'metodos.atualizado': 'Method updated.',
    'metodos.ultimoAtivo': 'At least one method must stay enabled.',
  },
  es: {
    'metodos.titulo': 'Métodos de pago',
    'metodos.subtitulo': 'Formas de pago disponibles para los usuarios.',
    'metodos.credit_card': 'Tarjeta de crédito',
    'metodos.boleto': 'Boleto',
    'metodos.pix': 'Pix',
    'metodos.ativado': 'Activado',
    'metodos.desativado': 'Desactivado',
    'metodos.atualizado': 'Método actualizado.',
    'metodos.ultimoAtivo': 'Debe mantenerse al menos un método activo.',
  },
};
