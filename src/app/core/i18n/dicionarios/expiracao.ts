import type { Locale } from '../locale.model';

/** `PANEL/17-expiracao-assinaturas.md`. */
export const DICIONARIO_EXPIRACAO: Record<Locale, Record<string, string>> = {
  'pt-BR': {
    'expiracao.titulo': 'Expiração de assinaturas',
    'expiracao.subtitulo': 'Rotina que marca assinaturas vencidas como expiradas.',
    'expiracao.executarAgora': 'Executar agora',
    'expiracao.executada': 'Execução concluída. Assinaturas expiradas:',
    'expiracao.colunaJob': 'Rotina',
    'expiracao.colunaStatus': 'Status',
    'expiracao.colunaInicio': 'Início',
    'expiracao.colunaFim': 'Fim',
    'expiracao.vazioTitulo': 'Nenhuma execução registrada ainda',
  },
  en: {
    'expiracao.titulo': 'Subscription expiry',
    'expiracao.subtitulo': 'Routine that marks overdue subscriptions as expired.',
    'expiracao.executarAgora': 'Run now',
    'expiracao.executada': 'Run finished. Subscriptions expired:',
    'expiracao.colunaJob': 'Job',
    'expiracao.colunaStatus': 'Status',
    'expiracao.colunaInicio': 'Started',
    'expiracao.colunaFim': 'Finished',
    'expiracao.vazioTitulo': 'No runs logged yet',
  },
  es: {
    'expiracao.titulo': 'Expiración de suscripciones',
    'expiracao.subtitulo': 'Rutina que marca como expiradas las suscripciones vencidas.',
    'expiracao.executarAgora': 'Ejecutar ahora',
    'expiracao.executada': 'Ejecución terminada. Suscripciones expiradas:',
    'expiracao.colunaJob': 'Rutina',
    'expiracao.colunaStatus': 'Estado',
    'expiracao.colunaInicio': 'Inicio',
    'expiracao.colunaFim': 'Fin',
    'expiracao.vazioTitulo': 'Todavía no hay ejecuciones registradas',
  },
};
