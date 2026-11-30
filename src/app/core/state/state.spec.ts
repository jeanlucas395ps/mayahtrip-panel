import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore, Store } from '@ngrx/store';
import { API_ADMIN } from '../http/api-base';
import { LOCALE_PADRAO, gravarLocaleArmazenado, lerLocaleArmazenado } from '../i18n/locale.model';
import { AuthActions } from './auth/auth.actions';
import { AuthEffects } from './auth/auth.effects';
import { CHAVE_TOKEN_SESSAO, authFeature, selectCarregando, selectEmail, selectErro, selectToken } from './auth/auth.reducer';
import { selectEstaAutenticado } from './auth/auth.selectors';
import { UiActions } from './ui/ui.actions';
import { UiEffects } from './ui/ui.effects';
import { selectBarraLateralRecolhida, selectLocale, uiFeature } from './ui/ui.reducer';

function montar() {
  sessionStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([]),
      provideStore({ [authFeature.name]: authFeature.reducer, [uiFeature.name]: uiFeature.reducer }),
      provideEffects(AuthEffects, UiEffects),
    ],
  });
  const router = TestBed.inject(Router);
  vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  return { store: TestBed.inject(Store), http: TestBed.inject(HttpTestingController), router };
}

describe('estado de autenticação', () => {
  it('entra com sucesso: persiste o token e navega para /inicio', () => {
    const { store, http, router } = montar();
    store.dispatch(AuthActions.entrarSolicitado({ email: 'a@b.c', senha: 'x' }));
    expect(store.selectSignal(selectCarregando)()).toBe(true);
    expect(store.selectSignal(selectEmail)()).toBe('a@b.c');
    http.expectOne(`${API_ADMIN}/sign-in`).flush({ accessToken: 'tok' });
    expect(store.selectSignal(selectToken)()).toBe('tok');
    expect(store.selectSignal(selectEstaAutenticado)()).toBe(true);
    expect(sessionStorage.getItem(CHAVE_TOKEN_SESSAO)).toBe('tok');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/inicio');
  });

  it('falha de entrada guarda a chave de erro', () => {
    const { store, http } = montar();
    store.dispatch(AuthActions.entrarSolicitado({ email: 'a@b.c', senha: 'x' }));
    http.expectOne(`${API_ADMIN}/sign-in`).flush({}, { status: 401, statusText: 'no' });
    expect(store.selectSignal(selectErro)()).toBe('auth.erroEntrada');
    expect(store.selectSignal(selectEstaAutenticado)()).toBe(false);
  });

  it('sair limpa a sessão mesmo se o servidor falhar', () => {
    const { store, http, router } = montar();
    store.dispatch(AuthActions.entrarSucesso({ accessToken: 'tok' }));
    store.dispatch(AuthActions.sairSolicitado());
    http.expectOne(`${API_ADMIN}/logout`).flush({}, { status: 500, statusText: 'no' });
    expect(store.selectSignal(selectToken)()).toBeNull();
    expect(sessionStorage.getItem(CHAVE_TOKEN_SESSAO)).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/entrar');
  });

  it('sair com sucesso também conclui', () => {
    const { store, http } = montar();
    store.dispatch(AuthActions.sessaoRestaurada({ accessToken: 'tok' }));
    store.dispatch(AuthActions.sairSolicitado());
    http.expectOne(`${API_ADMIN}/logout`).flush(null);
    expect(store.selectSignal(selectToken)()).toBeNull();
  });
});

describe('estado de UI', () => {
  beforeEach(() => localStorage.clear());

  it('alterna a barra lateral e troca o idioma persistindo a escolha', () => {
    const { store } = montar();
    store.dispatch(UiActions.barraLateralAlternada());
    expect(store.selectSignal(selectBarraLateralRecolhida)()).toBe(true);
    store.dispatch(UiActions.idiomaDefinido({ locale: 'es' }));
    expect(store.selectSignal(selectLocale)()).toBe('es');
    expect(lerLocaleArmazenado()).toBe('es');
  });

  it('locale armazenado inválido cai no padrão', () => {
    localStorage.setItem('painel-idioma', 'xx');
    expect(lerLocaleArmazenado()).toBe(LOCALE_PADRAO);
    gravarLocaleArmazenado('en');
    expect(lerLocaleArmazenado()).toBe('en');
  });
});
