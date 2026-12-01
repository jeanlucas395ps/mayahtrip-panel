import { TestBed } from '@angular/core/testing';
import { API_ADMIN } from '../../core/http/api-base';
import { ToastService } from '../../ui/toast/toast.service';
import { configurar } from '../../../testing/harness';
import { CacheApiService, type EstadoCaches } from './cache-api.service';
import { CachePage } from './cache-page/cache-page';

const URL_CACHE = `${API_ADMIN}/platform/cache`;

const estado: EstadoCaches = {
  groups: [
    {
      id: 'places',
      prefix: 'places:',
      label: 'Places',
      keyCount: 2,
      sample: [
        { key: 'places:a', ttlSeconds: 30 },
        { key: 'places:b', ttlSeconds: null },
      ],
    },
    { id: 'unsplash', prefix: 'unsplash:', label: 'Unsplash', keyCount: 0, sample: [] },
  ],
};

describe('CacheApiService', () => {
  it('lista, limpa grupo (com encode) e apaga chave pela API admin', () => {
    const http = configurar();
    const api = TestBed.inject(CacheApiService);

    let listado: EstadoCaches | undefined;
    api.listar().subscribe((e) => (listado = e));
    const listar = http.expectOne(URL_CACHE);
    expect(listar.request.method).toBe('GET');
    listar.flush(estado);
    expect(listado).toEqual(estado);

    let limpos = -1;
    api.limparGrupo('a/b c').subscribe((r) => (limpos = r.deleted));
    const limpar = http.expectOne(`${URL_CACHE}/a%2Fb%20c/clear`);
    expect(limpar.request.method).toBe('POST');
    expect(limpar.request.body).toEqual({});
    limpar.flush({ deleted: 7 });
    expect(limpos).toBe(7);

    api.apagarChave('places:a').subscribe();
    const apagar = http.expectOne((r) => r.url === `${URL_CACHE}/keys`);
    expect(apagar.request.method).toBe('DELETE');
    expect(apagar.request.params.get('key')).toBe('places:a');
    apagar.flush({ deleted: 1 });

    http.verify();
  });
});

describe('CachePage', () => {
  function montar() {
    const http = configurar();
    const fixture = TestBed.createComponent(CachePage);
    const toast = TestBed.inject(ToastService);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { http, fixture, toast, el };
  }

  it('mostra spinner enquanto carrega e renderiza grupos, chaves, TTL e estado vazio', () => {
    const { http, fixture, el } = montar();
    expect(el.querySelector('mt-spinner')).not.toBeNull();

    http.expectOne(URL_CACHE).flush(estado);
    fixture.detectChanges();

    expect(el.querySelector('mt-spinner')).toBeNull();
    const titulos = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(titulos).toEqual(['Places', 'Unsplash']);
    expect(el.textContent).toContain('2 chaves');
    expect(Array.from(el.querySelectorAll('.chave')).map((c) => c.textContent)).toEqual(['places:a', 'places:b']);
    expect(Array.from(el.querySelectorAll('.ttl')).map((c) => c.textContent)).toEqual(['30s', 'sem TTL']);
    expect(el.querySelector('.grupo__vazio')?.textContent).toContain('Nenhuma chave neste grupo');
  });

  it('erro na primeira carga: guarda mensagem da API, avisa por toast e permite tentar novamente', () => {
    const { http, fixture, toast, el } = montar();
    http.expectOne(URL_CACHE).flush({ message: 'redis fora' }, { status: 503, statusText: 'x' });
    fixture.detectChanges();

    expect(el.querySelector('.erro-card')?.textContent).toContain('redis fora');
    expect(el.querySelector('.grupos')).toBeNull();
    expect(toast.itens()).toEqual([expect.objectContaining({ mensagem: 'redis fora', tom: 'erro' })]);

    const tentar = el.querySelector('.erro-card button') as HTMLButtonElement;
    tentar.click();
    http.expectOne(URL_CACHE).flush(estado);
    fixture.detectChanges();
    expect(el.querySelector('.erro-card')).toBeNull();
    expect(el.querySelectorAll('.grupo').length).toBe(2);
  });

  it('erro sem mensagem usa o texto genérico', () => {
    const { http, fixture, el } = montar();
    http.expectOne(URL_CACHE).flush(null, { status: 500, statusText: 'x' });
    fixture.detectChanges();
    expect(el.querySelector('.erro-card p')?.textContent?.trim()).toBeTruthy();
  });

  it('limpar grupo chama a API do grupo, confirma com contagem e recarrega', () => {
    const { http, fixture, toast } = montar();
    http.expectOne(URL_CACHE).flush(estado);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.grupo__acoes button') as HTMLButtonElement).click();
    const req = http.expectOne(`${URL_CACHE}/places/clear`);
    expect(req.request.method).toBe('POST');
    req.flush({ deleted: 5 });

    expect(toast.itens().at(-1)).toEqual(expect.objectContaining({ tom: 'sucesso', mensagem: expect.stringContaining('(5)') }));
    http.expectOne(URL_CACHE).flush({ groups: [] });
    http.verify();
  });

  it('falha ao limpar grupo mostra erro e não recarrega', () => {
    const { http, fixture, toast } = montar();
    http.expectOne(URL_CACHE).flush(estado);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.grupo__acoes button') as HTMLButtonElement).click();
    http.expectOne(`${URL_CACHE}/places/clear`).flush({ message: 'negado' }, { status: 403, statusText: 'x' });

    expect(toast.itens().at(-1)).toEqual(expect.objectContaining({ tom: 'erro', mensagem: 'negado' }));
    http.verify();
  });

  it('apagar chave envia a chave, confirma e recarrega; falha mostra erro', () => {
    const { http, fixture, toast } = montar();
    http.expectOne(URL_CACHE).flush(estado);
    fixture.detectChanges();
    const apagar = () => (fixture.nativeElement.querySelector('.grupo__chaves li button') as HTMLButtonElement).click();

    apagar();
    const ok = http.expectOne((r) => r.url === `${URL_CACHE}/keys`);
    expect(ok.request.method).toBe('DELETE');
    expect(ok.request.params.get('key')).toBe('places:a');
    ok.flush({ deleted: 1 });
    expect(toast.itens().at(-1)).toEqual(expect.objectContaining({ tom: 'sucesso', mensagem: 'Chave removida.' }));
    http.expectOne(URL_CACHE).flush(estado);

    apagar();
    http.expectOne((r) => r.url === `${URL_CACHE}/keys`).flush({ message: 'sem chave' }, { status: 404, statusText: 'x' });
    expect(toast.itens().at(-1)).toEqual(expect.objectContaining({ tom: 'erro', mensagem: 'sem chave' }));
    http.verify();
  });

  it('botão Atualizar recarrega sem esconder grupos já exibidos', () => {
    const { http, fixture, el } = montar();
    http.expectOne(URL_CACHE).flush(estado);
    fixture.detectChanges();

    (el.querySelector('.pagina__topo button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.grupo').length).toBe(2);
    http.expectOne(URL_CACHE).flush({ groups: [estado.groups[0]] });
    fixture.detectChanges();
    expect(el.querySelectorAll('.grupo').length).toBe(1);
  });

  it('formatarTtl converte segundos, minutos e horas', () => {
    const { http, fixture } = montar();
    http.expectOne(URL_CACHE).flush(estado);
    const page = fixture.componentInstance;
    expect(page.formatarTtl(59)).toBe('59s');
    expect(page.formatarTtl(120)).toBe('2m');
    expect(page.formatarTtl(7200)).toBe('2h');
    expect(page.formatarTtl(null)).toBe('sem TTL');
  });
});
