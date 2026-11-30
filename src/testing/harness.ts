import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import type { EnvironmentProviders, Provider, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { of } from 'rxjs';
import { authFeature } from '../app/core/state/auth/auth.reducer';
import { uiFeature } from '../app/core/state/ui/ui.reducer';
import { ModalService } from '../app/ui/modal/modal.service';

export function modalFalso(confirmar = true, resultadoAbrir: unknown = undefined) {
  return {
    confirmar: vi.fn().mockResolvedValue(confirmar),
    abrir: vi.fn().mockReturnValue({ closed: of(resultadoAbrir) }),
  };
}

export function provedoresBase(extras: (Provider | EnvironmentProviders)[] = []): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(),
    provideHttpClientTesting(),
    provideRouter([]),
    provideStore({ [uiFeature.name]: uiFeature.reducer, [authFeature.name]: authFeature.reducer }),
    ...extras,
  ];
}

export function configurar(extras: (Provider | EnvironmentProviders)[] = []) {
  TestBed.configureTestingModule({ providers: provedoresBase(extras) });
  return TestBed.inject(HttpTestingController);
}

export function comModal(extras: (Provider | EnvironmentProviders)[] = [], confirmar = true, resultadoAbrir: unknown = undefined) {
  const modal = modalFalso(confirmar, resultadoAbrir);
  const http = configurar([{ provide: ModalService, useValue: modal }, ...extras]);
  return { http, modal };
}

/** Responde a todas as requisições pendentes (inclusive as encadeadas) com `corpo(url)`. */
export function responderTodas(http: HttpTestingController, corpo: (url: string, metodo: string) => unknown = () => []): number {
  let total = 0;
  for (let rodada = 0; rodada < 10; rodada++) {
    const pendentes = http.match(() => true);
    if (pendentes.length === 0) break;
    for (const req of pendentes) {
      req.flush(corpo(req.request.url, req.request.method) as object);
      total++;
    }
  }
  return total;
}

export function falharTodas(http: HttpTestingController, status = 500, corpo: unknown = { message: 'falhou' }): number {
  const pendentes = http.match(() => true);
  for (const req of pendentes) req.flush(corpo as object, { status, statusText: 'erro' });
  return pendentes.length;
}

export async function montar<T>(tipo: Type<T>, http: HttpTestingController, corpo?: (url: string, metodo: string) => unknown) {
  const fixture = TestBed.createComponent(tipo);
  fixture.detectChanges();
  responderTodas(http, corpo);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
}

export function comDialogo(dados: unknown, extras: (Provider | EnvironmentProviders)[] = []) {
  const close = vi.fn();
  const http = configurar([{ provide: DIALOG_DATA, useValue: dados }, { provide: DialogRef, useValue: { close } }, ...extras]);
  return { http, close };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Cenario {
  tipo: Type<any>;
  /** fragmento de URL -> corpo da resposta (primeiro que casar vence; padrão: `[]` em GET e `{}` nos demais). */
  dados?: Record<string, unknown>;
  entradas?: Record<string, unknown>;
  providers?: (Provider | EnvironmentProviders)[];
  /** O que `modal.abrir(...).closed` emite no cenário de sucesso. */
  resultadoModal?: unknown;
  /** Roda depois de configurar o TestBed e antes de criar o componente (ex.: popular caches). */
  antes?: () => void;
  preparar?: (instancia: any) => void | Promise<void>;
  acoes?: ((instancia: any) => unknown)[];
}

function corpoPorUrl(dados: Record<string, unknown>) {
  return (url: string, metodo: string): unknown => {
    for (const [fragmento, corpo] of Object.entries(dados)) if (url.includes(fragmento)) return corpo;
    return metodo === 'GET' ? [] : {};
  };
}

async function executarCenario(c: Cenario, modo: 'ok' | 'erro' | 'cancelar' | 'carga-falha') {
  const { http, modal } = comModal(c.providers ?? [], modo !== 'cancelar', modo === 'cancelar' ? undefined : c.resultadoModal);
  const router = TestBed.inject(Router);
  vi.spyOn(router, 'navigate').mockResolvedValue(true);
  vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  c.antes?.();
  const corpo = corpoPorUrl(c.dados ?? {});
  const fx = TestBed.createComponent(c.tipo);
  for (const [nome, valor] of Object.entries(c.entradas ?? {})) fx.componentRef.setInput(nome, valor);
  fx.detectChanges();
  if (modo === 'carga-falha') {
    falharTodas(http);
    fx.detectChanges();
    await fx.whenStable();
    return { fx, http, modal };
  }
  responderTodas(http, corpo);
  fx.detectChanges();
  await fx.whenStable();
  const instancia = fx.componentInstance as any;
  await c.preparar?.(instancia);
  fx.detectChanges();
  for (const acao of c.acoes ?? []) {
    await acao(instancia);
    if (modo === 'erro') falharTodas(http);
    else responderTodas(http, corpo);
    fx.detectChanges();
    await fx.whenStable();
  }
  return { fx, http, modal };
}

/** Registra os cenários padrão (sucesso, erro da API, cancelamento e falha de carga) de uma tela. */
export function descreverCenario(nome: string, c: Cenario): void {
  describe(nome, () => {
    it('carrega, renderiza e executa as ações com sucesso', async () => {
      const { fx } = await executarCenario(c, 'ok');
      expect(fx.nativeElement).toBeTruthy();
    });
    it('trata erros da API nas ações', async () => {
      const { fx } = await executarCenario(c, 'erro');
      expect(fx.nativeElement).toBeTruthy();
    });
    it('respeita o cancelamento dos diálogos', async () => {
      const { fx } = await executarCenario(c, 'cancelar');
      expect(fx.nativeElement).toBeTruthy();
    });
    it('trata falha na carga inicial', async () => {
      const { fx } = await executarCenario(c, 'carga-falha');
      expect(fx.nativeElement).toBeTruthy();
    });
  });
}

/** Provider de `ActivatedRoute` com `paramMap`/`queryParamMap` fixos. */
export function rotaCom(params: Record<string, string>, query: Record<string, string> = {}) {
  return {
    provide: ActivatedRoute,
    useValue: { snapshot: { paramMap: convertToParamMap(params), queryParamMap: convertToParamMap(query) }, paramMap: of(convertToParamMap(params)) },
  };
}
