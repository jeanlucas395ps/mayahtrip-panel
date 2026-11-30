import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, type ActivatedRouteSnapshot, type RouterStateSnapshot } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { API_ADMIN } from '../http/api-base';
import { AuthActions } from '../state/auth/auth.actions';
import { authFeature } from '../state/auth/auth.reducer';
import { AuthApiService } from './auth-api.service';
import { authGuard } from './auth.guard';

describe('AuthApiService', () => {
  it('entra e sai pelas rotas admin', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const api = TestBed.inject(AuthApiService);
    const http = TestBed.inject(HttpTestingController);
    api.entrar('a@b.c', 'senha').subscribe();
    const entrar = http.expectOne(`${API_ADMIN}/sign-in`);
    expect(entrar.request.body).toEqual({ email: 'a@b.c', senha: 'senha' });
    entrar.flush({ accessToken: 't' });
    api.sair().subscribe();
    http.expectOne(`${API_ADMIN}/logout`).flush(null);
  });
});

describe('authGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideStore({ [authFeature.name]: authFeature.reducer })] });
  });

  const executar = () =>
    TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, { url: '/viagens' } as RouterStateSnapshot));

  it('redireciona para /entrar sem sessão', () => {
    const resultado = executar() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/entrar?continuar=%2Fviagens');
  });

  it('libera com sessão', () => {
    TestBed.inject(Store).dispatch(AuthActions.sessaoRestaurada({ accessToken: 't' }));
    expect(executar()).toBe(true);
  });
});
