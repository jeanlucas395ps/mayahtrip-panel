import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, type Route } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { App } from './app';
import { routes } from './app.routes';
import { authFeature } from './core/state/auth/auth.reducer';
import { uiFeature } from './core/state/ui/ui.reducer';

function achatar(lista: Route[]): Route[] {
  return lista.flatMap((rota) => [rota, ...achatar(rota.children ?? [])]);
}

describe('rotas', () => {
  it('todas as rotas lazy resolvem para um componente', async () => {
    const lazy = achatar(routes).filter((r) => r.loadComponent);
    expect(lazy.length).toBeGreaterThan(30);
    for (const rota of lazy) {
      const componente = await (rota.loadComponent as () => Promise<unknown>)();
      expect(componente).toBeTruthy();
    }
  });

  it('as telas protegidas declaram o título do breadcrumb', () => {
    const filhas = routes.find((r) => r.path === '')!.children!.filter((r) => r.loadComponent);
    for (const rota of filhas) expect(rota.data?.['titulo'], rota.path).toBeTruthy();
  });

  it('sem sessão, / redireciona para /entrar', async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideStore({ [authFeature.name]: authFeature.reducer, [uiFeature.name]: uiFeature.reducer })],
    });
    const fx = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/viagens');
    fx.detectChanges();
    expect(router.url).toContain('/entrar');
  });
});
