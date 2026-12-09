import type { NomeIcone } from '../../ui/icon/icon';

export interface ItemNav {
  rotuloChave: string;
  rota: string;
  icone: NomeIcone;
}

export interface GrupoNav {
  tituloChave: string;
  itens: ItemNav[];
}

export const NAV: readonly GrupoNav[] = [
  {
    tituloChave: 'shell.grupoPrincipal',
    itens: [
      { rotuloChave: 'shell.navInicio', rota: '/inicio', icone: 'inicio' },
      { rotuloChave: 'shell.navAdministradores', rota: '/administradores', icone: 'escudo' },
      { rotuloChave: 'shell.navSaude', rota: '/saude', icone: 'pulso' },
    ],
  },
  {
    tituloChave: 'shell.grupoViagens',
    itens: [
      { rotuloChave: 'shell.navViagens', rota: '/viagens', icone: 'mala' },
      { rotuloChave: 'shell.navUsuarios', rota: '/usuarios', icone: 'usuario' },
      { rotuloChave: 'shell.navPro', rota: '/pro-promocional', icone: 'estrela' },
      { rotuloChave: 'shell.navLugares', rota: '/lugares', icone: 'pino' },
      { rotuloChave: 'shell.navLugaresRelevantes', rota: '/lugares-relevantes', icone: 'estrela' },
      { rotuloChave: 'shell.navGeografia', rota: '/geografia/paises', icone: 'globo' },
      { rotuloChave: 'shell.navPublicacoes', rota: '/publicacoes', icone: 'imagem' },
      { rotuloChave: 'shell.navDenuncias', rota: '/denuncias', icone: 'bandeira' },
    ],
  },
  {
    tituloChave: 'shell.grupoConteudo',
    itens: [
      { rotuloChave: 'shell.navMaya', rota: '/maya', icone: 'conversa' },
      { rotuloChave: 'shell.navMala', rota: '/mala', icone: 'bolsa' },
      { rotuloChave: 'shell.navHub', rota: '/hub-conteudo', icone: 'camadas' },
    ],
  },
  {
    tituloChave: 'shell.grupoPagamentos',
    itens: [
      { rotuloChave: 'shell.navFinanceiro', rota: '/financeiro', icone: 'grafico' },
      { rotuloChave: 'shell.navPlanos', rota: '/planos', icone: 'etiqueta' },
      { rotuloChave: 'shell.navCupons', rota: '/cupons', icone: 'ticket' },
      { rotuloChave: 'shell.navPagamentos', rota: '/pagamentos', icone: 'cartao' },
      { rotuloChave: 'shell.navAssinaturas', rota: '/assinaturas', icone: 'repetir' },
      { rotuloChave: 'shell.navEstorno', rota: '/estorno', icone: 'desfazer' },
      { rotuloChave: 'shell.navMetodos', rota: '/metodos-pagamento', icone: 'carteira' },
      { rotuloChave: 'shell.navLogs', rota: '/logs-asaas', icone: 'lista' },
      { rotuloChave: 'shell.navExpiracao', rota: '/expiracao', icone: 'relogio' },
    ],
  },
  {
    tituloChave: 'shell.grupoMonitoramento',
    itens: [
      { rotuloChave: 'shell.navLogsGpt', rota: '/logs-gpt', icone: 'conversa' },
      { rotuloChave: 'shell.navLogsGoogle', rota: '/logs-google', icone: 'pino' },
    ],
  },
  {
    tituloChave: 'shell.grupoSistema',
    itens: [
      { rotuloChave: 'shell.navFilas', rota: '/filas', icone: 'camadas' },
      { rotuloChave: 'shell.navCache', rota: '/cache', icone: 'lista' },
      { rotuloChave: 'shell.navAjustes', rota: '/ajustes', icone: 'controles' },
    ],
  },
] as const;
