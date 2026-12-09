import type { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { LoginPage } from './features/auth/login-page/login-page';

export const routes: Routes = [
  {
    // KAN-140: eager de propósito. É a primeira tela e o LCP; em lazy, o main.js
    // abria uma cadeia de chunks (RTT por degrau) antes de a foto poder pintar.
    path: 'entrar',
    component: LoginPage,
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/shell/app-shell/app-shell').then((m) => m.AppShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        loadComponent: () => import('./features/dashboard/dashboard-page/dashboard-page').then((m) => m.DashboardPage),
        data: { titulo: 'dashboard.titulo' },
      },
      {
        path: 'administradores',
        loadComponent: () => import('./features/administradores/administradores-page/administradores-page').then((m) => m.AdministradoresPage),
        data: { titulo: 'admin.titulo' },
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./features/usuarios/usuarios-page/usuarios-page').then((m) => m.UsuariosPage),
        data: { titulo: 'usuarios.titulo' },
      },
      {
        path: 'geografia/paises',
        loadComponent: () => import('./features/geografia/paises-list-page/paises-list-page').then((m) => m.PaisesListPage),
        data: { titulo: 'geo.paisesTitulo' },
      },
      {
        path: 'geografia/paises/:id',
        loadComponent: () => import('./features/geografia/pais-detail-page/pais-detail-page').then((m) => m.PaisDetailPage),
        data: { titulo: 'geo.paisesTitulo' },
      },
      {
        path: 'geografia/cidades',
        loadComponent: () => import('./features/geografia/cidades-list-page/cidades-list-page').then((m) => m.CidadesListPage),
        data: { titulo: 'geo.cidadesTitulo' },
      },
      {
        path: 'geografia/cidades/:id',
        loadComponent: () => import('./features/geografia/cidade-detail-page/cidade-detail-page').then((m) => m.CidadeDetailPage),
        data: { titulo: 'geo.cidadesTitulo' },
      },
      {
        path: 'lugares',
        loadComponent: () => import('./features/lugares/lugares-list-page/lugares-list-page').then((m) => m.LugaresListPage),
        data: { titulo: 'lugares.titulo' },
      },
      {
        path: 'lugares/:id',
        loadComponent: () => import('./features/lugares/lugar-detail-page/lugar-detail-page').then((m) => m.LugarDetailPage),
        data: { titulo: 'lugares.titulo' },
      },
      {
        path: 'lugares-relevantes',
        loadComponent: () => import('./features/lugares-relevantes/lugares-relevantes-page/lugares-relevantes-page').then((m) => m.LugaresRelevantesPage),
        data: { titulo: 'relevantes.titulo' },
      },
      {
        path: 'viagens',
        loadComponent: () => import('./features/viagens/viagens-page/viagens-page').then((m) => m.ViagensPage),
        data: { titulo: 'viagens.titulo' },
      },
      {
        path: 'viagens/:id',
        loadComponent: () => import('./features/viagens/viagem-detail-page/viagem-detail-page').then((m) => m.ViagemDetailPage),
        data: { titulo: 'viagens.titulo' },
      },
      {
        path: 'denuncias',
        loadComponent: () => import('./features/denuncias/denuncias-page/denuncias-page').then((m) => m.DenunciasPage),
        data: { titulo: 'denuncias.titulo' },
      },
      {
        path: 'publicacoes',
        loadComponent: () => import('./features/publicacoes/publicacoes-page/publicacoes-page').then((m) => m.PublicacoesPage),
        data: { titulo: 'publicacoes.titulo' },
      },
      {
        path: 'financeiro',
        loadComponent: () => import('./features/financeiro/financeiro-page/financeiro-page').then((m) => m.FinanceiroPage),
        data: { titulo: 'financeiro.titulo' },
      },
      {
        path: 'planos',
        loadComponent: () => import('./features/planos/planos-page/planos-page').then((m) => m.PlanosPage),
        data: { titulo: 'planos.titulo' },
      },
      {
        path: 'cupons',
        loadComponent: () => import('./features/cupons/cupons-page/cupons-page').then((m) => m.CuponsPage),
        data: { titulo: 'cupons.titulo' },
      },
      {
        path: 'pro-promocional',
        loadComponent: () => import('./features/pro-promocional/pro-promocional-page/pro-promocional-page').then((m) => m.ProPromocionalPage),
        data: { titulo: 'pro.titulo' },
      },
      {
        path: 'pagamentos',
        loadComponent: () => import('./features/pagamentos/pagamentos-page/pagamentos-page').then((m) => m.PagamentosPage),
        data: { titulo: 'pagamentos.titulo' },
      },
      {
        path: 'assinaturas',
        loadComponent: () => import('./features/assinaturas/assinaturas-page/assinaturas-page').then((m) => m.AssinaturasPage),
        data: { titulo: 'assinaturas.titulo' },
      },
      {
        path: 'estorno',
        loadComponent: () => import('./features/estorno/estorno-page/estorno-page').then((m) => m.EstornoPage),
        data: { titulo: 'estorno.titulo' },
      },
      {
        path: 'metodos-pagamento',
        loadComponent: () => import('./features/metodos-pagamento/metodos-pagamento-page/metodos-pagamento-page').then((m) => m.MetodosPagamentoPage),
        data: { titulo: 'metodos.titulo' },
      },
      {
        path: 'logs-gpt',
        loadComponent: () => import('./features/logs-chamadas/logs-chamadas-page/logs-chamadas-page').then((m) => m.LogsChamadasPage),
        data: { titulo: 'logsChamadas.tituloGpt', provedor: 'gpt' },
      },
      {
        path: 'logs-google',
        loadComponent: () => import('./features/logs-chamadas/logs-chamadas-page/logs-chamadas-page').then((m) => m.LogsChamadasPage),
        data: { titulo: 'logsChamadas.tituloGoogle', provedor: 'google' },
      },
      {
        path: 'logs-asaas',
        loadComponent: () => import('./features/logs-asaas/logs-asaas-page/logs-asaas-page').then((m) => m.LogsAsaasPage),
        data: { titulo: 'logs.titulo' },
      },
      {
        path: 'expiracao',
        loadComponent: () => import('./features/expiracao/expiracao-page/expiracao-page').then((m) => m.ExpiracaoPage),
        data: { titulo: 'expiracao.titulo' },
      },
      {
        path: 'maya',
        loadComponent: () => import('./features/maya/maya-page/maya-page').then((m) => m.MayaPage),
        data: { titulo: 'maya.titulo' },
      },
      {
        path: 'mala',
        loadComponent: () => import('./features/mala/mala-page/mala-page').then((m) => m.MalaPage),
        data: { titulo: 'mala.titulo' },
      },
      {
        path: 'hub-conteudo',
        loadComponent: () => import('./features/hub-conteudo/hub-conteudo-page/hub-conteudo-page').then((m) => m.HubConteudoPage),
        data: { titulo: 'hub.titulo' },
      },
      {
        path: 'filas',
        loadComponent: () => import('./features/filas/filas-page/filas-page').then((m) => m.FilasPage),
        data: { titulo: 'filas.titulo' },
      },
      {
        path: 'cache',
        loadComponent: () => import('./features/cache/cache-page/cache-page').then((m) => m.CachePage),
        data: { titulo: 'cache.titulo' },
      },
      {
        path: 'saude',
        loadComponent: () => import('./features/saude/saude-page/saude-page').then((m) => m.SaudePage),
        data: { titulo: 'saude.titulo' },
      },
      {
        path: 'ajustes',
        loadComponent: () => import('./features/ajustes/ajustes-page/ajustes-page').then((m) => m.AjustesPage),
        data: { titulo: 'ajustes.titulo' },
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
