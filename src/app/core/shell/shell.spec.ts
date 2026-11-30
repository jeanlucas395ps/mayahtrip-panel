import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Store } from '@ngrx/store';
import { provideStore } from '@ngrx/store';
import { configurar } from '../../../testing/harness';
import { AuthActions } from '../state/auth/auth.actions';
import { authFeature } from '../state/auth/auth.reducer';
import { uiFeature } from '../state/ui/ui.reducer';
import { AppShell } from './app-shell/app-shell';
import { Breadcrumb } from './breadcrumb/breadcrumb';
import { Sidebar } from './sidebar/sidebar';
import { Topbar } from './topbar/topbar';

@Component({ template: 'pagina' })
class Pagina {}

describe('casca do painel', () => {
  it('Sidebar lista todos os grupos de navegação', () => {
    configurar();
    const fx = TestBed.createComponent(Sidebar);
    fx.detectChanges();
    const el = fx.nativeElement as HTMLElement;
    expect(el.querySelectorAll('a.item').length).toBeGreaterThan(20);
    expect(el.querySelectorAll('.grupo').length).toBe(5);
  });

  it('Topbar troca idioma e dispara saída', () => {
    configurar();
    const store = TestBed.inject(Store);
    const dispatch = vi.spyOn(store, 'dispatch');
    store.dispatch(AuthActions.entrarSolicitado({ email: 'admin@x.com', senha: 's' }));
    const fx = TestBed.createComponent(Topbar);
    fx.detectChanges();
    const el = fx.nativeElement as HTMLElement;
    el.querySelectorAll<HTMLButtonElement>('.idioma__opcao')[1].click();
    fx.detectChanges();
    expect(fx.componentInstance['i18n'].locale()).toBe('en');
    fx.componentInstance.sair();
    expect(dispatch).toHaveBeenCalledWith(AuthActions.sairSolicitado());
    el.querySelector<HTMLButtonElement>('.conta')!.click();
    fx.detectChanges();
    expect(document.body.textContent).toContain('admin@x.com');
  });

  it('Breadcrumb acompanha o título da rota ativa', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'a', component: Pagina, data: { titulo: 'saude.titulo' } }, { path: 'b', component: Pagina }]),
        provideStore({ [uiFeature.name]: uiFeature.reducer, [authFeature.name]: authFeature.reducer }),
      ],
    });
    const router = TestBed.inject(Router);
    const fx = TestBed.createComponent(Breadcrumb);
    fx.detectChanges();
    expect((fx.nativeElement as HTMLElement).querySelector('.migalha__atual')).toBeNull();
    await router.navigateByUrl('/a');
    fx.detectChanges();
    expect((fx.nativeElement as HTMLElement).querySelector('.migalha__atual')).toBeTruthy();
    await router.navigateByUrl('/b');
    fx.detectChanges();
    expect((fx.nativeElement as HTMLElement).querySelector('.migalha__atual')).toBeNull();
  });

  it('AppShell compõe barra lateral, topo e conteúdo', () => {
    configurar();
    const fx = TestBed.createComponent(AppShell);
    fx.detectChanges();
    const el = fx.nativeElement as HTMLElement;
    expect(el.querySelector('app-sidebar')).toBeTruthy();
    expect(el.querySelector('app-topbar')).toBeTruthy();
    expect(el.querySelector('mt-toast-outlet')).toBeTruthy();
  });
});
