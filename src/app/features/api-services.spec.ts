import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { Type } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_ADMIN, API_PUBLICA } from '../core/http/api-base';
import { configurar } from '../../testing/harness';
import { AdministradoresApiService } from './administradores/administradores-api.service';
import { AjustesApiService } from './ajustes/ajustes-api.service';
import { AssinaturasApiService } from './assinaturas/assinaturas-api.service';
import { CuponsApiService } from './cupons/cupons-api.service';
import { DashboardApiService } from './dashboard/dashboard-api.service';
import { DenunciasApiService } from './denuncias/denuncias-api.service';
import { EstornoApiService } from './estorno/estorno-api.service';
import { ExpiracaoApiService } from './expiracao/expiracao-api.service';
import { FilasApiService } from './filas/filas-api.service';
import { FinanceiroApiService } from './financeiro/financeiro-api.service';
import { GeografiaApiService } from './geografia/geografia-api.service';
import { GeografiaCacheService } from './geografia/geografia-cache.service';
import { HubConteudoApiService } from './hub-conteudo/hub-conteudo-api.service';
import { LogsAsaasApiService } from './logs-asaas/logs-asaas-api.service';
import { LugaresApiService } from './lugares/lugares-api.service';
import { LugaresRelevantesApiService } from './lugares-relevantes/lugares-relevantes-api.service';
import { MalaApiService } from './mala/mala-api.service';
import { MayaApiService } from './maya/maya-api.service';
import { MetodosPagamentoApiService } from './metodos-pagamento/metodos-pagamento-api.service';
import { PagamentosApiService } from './pagamentos/pagamentos-api.service';
import { PlanosApiService } from './planos/planos-api.service';
import { ProPromocionalApiService } from './pro-promocional/pro-promocional-api.service';
import { PublicacoesApiService } from './publicacoes/publicacoes-api.service';
import { SaudeApiService } from './saude/saude-api.service';
import { UsuariosApiService } from './usuarios/usuarios-api.service';
import { ViagensApiService } from './viagens/viagens-api.service';

const SERVICOS: Type<unknown>[] = [
  AdministradoresApiService,
  AjustesApiService,
  AssinaturasApiService,
  CuponsApiService,
  DashboardApiService,
  DenunciasApiService,
  EstornoApiService,
  ExpiracaoApiService,
  FilasApiService,
  FinanceiroApiService,
  GeografiaApiService,
  HubConteudoApiService,
  LogsAsaasApiService,
  LugaresApiService,
  LugaresRelevantesApiService,
  MalaApiService,
  MayaApiService,
  MetodosPagamentoApiService,
  PagamentosApiService,
  PlanosApiService,
  ProPromocionalApiService,
  PublicacoesApiService,
  SaudeApiService,
  UsuariosApiService,
  ViagensApiService,
];

const CANDIDATOS: unknown[][] = [
  ['id', 'x', 'y'],
  [{ from: 'a', to: 'b', year: '2026', status: 'ok', email: 'e', q: 'q' }, { a: 1 }],
  ['id', true, 'x'],
];

function observavel(valor: unknown): valor is Observable<unknown> {
  return typeof valor === 'object' && valor !== null && 'subscribe' in valor;
}

describe('serviços de API do painel', () => {
  for (const Servico of SERVICOS) {
    it(`${Servico.name}: cada método dispara uma requisição ao /v1/admin`, () => {
      const http = configurar();
      const servico = TestBed.inject(Servico) as unknown as Record<string, (...args: unknown[]) => unknown>;
      const metodos = Object.getOwnPropertyNames(Object.getPrototypeOf(servico)).filter((nome) => nome !== 'constructor' && typeof servico[nome] === 'function');
      expect(metodos.length).toBeGreaterThan(0);
      for (const nome of metodos) {
        let resultado: unknown;
        for (const args of CANDIDATOS) {
          try {
            resultado = servico[nome](...args);
            break;
          } catch {
            resultado = undefined;
          }
        }
        if (!observavel(resultado)) continue;
        resultado.subscribe({ error: () => undefined });
        const pendentes = http.match(() => true);
        expect(pendentes.length, `${Servico.name}.${nome}`).toBe(1);
        expect(pendentes[0].request.url.startsWith(API_ADMIN)).toBe(true);
        pendentes[0].flush(null);
      }
      (http as HttpTestingController).verify();
    });
  }

  it('GeografiaApiService e LugaresApiService montam urls públicas de mídia', () => {
    configurar();
    const geo = TestBed.inject(GeografiaApiService);
    const lugares = TestBed.inject(LugaresApiService);
    expect(geo.urlCapaPais('p1')).toBe(`${API_PUBLICA}/geography/countries/p1/cover`);
    expect(geo.urlCapaCidade('c1')).toBe(`${API_PUBLICA}/geography/cities/c1/cover`);
    expect(lugares.urlMidia('l1', 'm1')).toBe(`${API_PUBLICA}/catalog/places/l1/media/m1`);
  });

  it('ViagensApiService.listar ignora filtros vazios', () => {
    const http = configurar();
    TestBed.inject(ViagensApiService).listar({ q: 'rio', owner: '' }).subscribe();
    const req = http.expectOne((r) => r.url === `${API_ADMIN}/trips`);
    expect(req.request.params.get('q')).toBe('rio');
    expect(req.request.params.has('owner')).toBe(false);
    req.flush([]);
  });

  it('LugaresApiService monta params de listagem e envio de mídia', () => {
    const http = configurar();
    const api = TestBed.inject(LugaresApiService);
    api.listar(2, ' praia ', 'active').subscribe();
    const lista = http.expectOne((r) => r.url === `${API_ADMIN}/places`);
    expect(lista.request.params.get('q')).toBe('praia');
    expect(lista.request.params.get('status')).toBe('active');
    lista.flush({ items: [], total: 0, page: 2, pageSize: 20 });
    api.enviarMidia('l1', new File(['x'], 'a.png'), ' autor ', 3).subscribe();
    const envio = http.expectOne((r) => r.url === `${API_ADMIN}/places/l1/media`);
    expect(envio.request.params.get('atribuicao')).toBe('autor');
    expect(envio.request.params.get('ordem')).toBe('3');
    envio.flush(null);
  });

  it('GeografiaApiService monta params e envia capas', () => {
    const http = configurar();
    const api = TestBed.inject(GeografiaApiService);
    api.listarCidades(1, 'rio', 'br').subscribe();
    const req = http.expectOne((r) => r.url === `${API_ADMIN}/cities`);
    expect(req.request.params.get('countryId')).toBe('br');
    req.flush({ items: [] });
    api.enviarCapaPais('p', new File(['x'], 'a.png')).subscribe();
    http.expectOne(`${API_ADMIN}/countries/p/cover`).flush(null);
    api.enviarCapaCidade('c', new File(['x'], 'a.png')).subscribe();
    http.expectOne(`${API_ADMIN}/cities/c/cover`).flush(null);
  });
});

describe('GeografiaCacheService', () => {
  it('guarda países e cidades vistos nas listas', () => {
    configurar();
    const cache = TestBed.inject(GeografiaCacheService);
    const pais = { id: 'p1', name: 'Brasil' } as never;
    const cidade = { id: 'c1', name: 'Rio' } as never;
    cache.registrarPaises([pais]);
    cache.registrarCidades([cidade]);
    expect(cache.pais('p1')).toBe(pais);
    expect(cache.cidade('c1')).toBe(cidade);
    cache.registrarPais({ id: 'p2' } as never);
    cache.registrarCidade({ id: 'c2' } as never);
    expect(cache.pais('p2')).toBeDefined();
    expect(cache.cidade('c2')).toBeDefined();
    expect(cache.pais('zz')).toBeUndefined();
  });
});
