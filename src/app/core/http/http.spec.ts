import { HttpClient, provideHttpClient, withInterceptors, type HttpErrorResponse } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngrx/store';
import { authFeature } from '../state/auth/auth.reducer';
import { AuthActions } from '../state/auth/auth.actions';
import { selectToken } from '../state/auth/auth.reducer';
import { API_ADMIN, API_BASE, API_PUBLICA } from './api-base';
import { authInterceptor } from './auth.interceptor';
import { mensagemDoErro } from './erro';

describe('api-base', () => {
  afterEach(() => {
    delete (window as { __MAYAHTRIP_API_BASE__?: string }).__MAYAHTRIP_API_BASE__;
    vi.resetModules();
  });

  it('usa a base local por padrão', () => {
    expect(API_BASE).toBe('http://127.0.0.1:3000');
    expect(API_ADMIN).toBe(`${API_BASE}/v1/admin`);
    expect(API_PUBLICA).toBe(`${API_BASE}/v1`);
  });

  it('usa a base injetada no window sem barra final', async () => {
    window.__MAYAHTRIP_API_BASE__ = 'https://api.exemplo.com/';
    vi.resetModules();
    const modulo = await import('./api-base');
    expect(modulo.API_BASE).toBe('https://api.exemplo.com');
  });
});

describe('mensagemDoErro', () => {
  it('lê message do corpo ou cai no fallback', () => {
    expect(mensagemDoErro({ error: { message: 'boom' } } as HttpErrorResponse)).toBe('boom');
    expect(mensagemDoErro({ error: null } as HttpErrorResponse, 'fb')).toBe('fb');
    expect(mensagemDoErro({ error: {} } as HttpErrorResponse)).toBe('Erro');
  });
});

describe('authInterceptor', () => {
  function montar(token: string | null) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    });
    const store = TestBed.inject(Store);
    if (token) store.dispatch(AuthActions.sessaoRestaurada({ accessToken: token }));
    return { store, http: TestBed.inject(HttpClient), ctrl: TestBed.inject(HttpTestingController) };
  }

  it('injeta o Bearer em rotas admin', () => {
    const { http, ctrl } = montar('tok');
    http.get(`${API_ADMIN}/x`).subscribe();
    const req = ctrl.expectOne(`${API_ADMIN}/x`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    req.flush({});
  });

  it('não injeta fora de /v1/admin nem sem token', () => {
    const a = montar('tok');
    a.http.get('https://outro.com/x').subscribe();
    const req = a.ctrl.expectOne('https://outro.com/x');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('401 com token derruba a sessão', () => {
    const { http, ctrl, store } = montar('tok');
    http.get(`${API_ADMIN}/x`).subscribe({ error: () => undefined });
    ctrl.expectOne(`${API_ADMIN}/x`).flush({}, { status: 401, statusText: 'no' });
    expect(store.selectSignal(selectToken)()).toBeNull();
  });

  it('outros erros só propagam', () => {
    const { http, ctrl, store } = montar('tok');
    let status = 0;
    http.get(`${API_ADMIN}/x`).subscribe({ error: (e: HttpErrorResponse) => (status = e.status) });
    ctrl.expectOne(`${API_ADMIN}/x`).flush({}, { status: 500, statusText: 'no' });
    expect(status).toBe(500);
    expect(store.selectSignal(selectToken)()).toBe('tok');
  });
});
