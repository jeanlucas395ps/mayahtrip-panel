import { TestBed } from '@angular/core/testing';
import { descreverCenario, rotaCom } from '../../../testing/harness';
import { CidadeDetailPage } from './cidade-detail-page/cidade-detail-page';
import { CidadesListPage } from './cidades-list-page/cidades-list-page';
import { PaisDetailPage } from './pais-detail-page/pais-detail-page';
import { PaisesListPage } from './paises-list-page/paises-list-page';
import { GeografiaCacheService } from './geografia-cache.service';
import type { Cidade, Pais } from './geografia-api.service';

const pais: Pais = { id: 'p1', name: 'Brasil', iso2: 'BR', iso3: 'BRA', citiesCount: 2, coverStorageKey: 'k', isPopular: true, popularSort: 1 };
const paisSemNada: Pais = { id: 'p2', name: 'Xland', iso2: null, iso3: null, citiesCount: 0, coverStorageKey: null, isPopular: false, popularSort: 0 };
const cidade: Cidade = {
  id: 'c1', name: 'Rio', countryId: 'p1', countryName: 'Brasil', countryIso2: 'br', latitude: 1, longitude: 2, coverStorageKey: 'k', isPopular: true, popularSort: 1, isRelevant: true, relevantSort: 2,
};
const cidadeSemNada: Cidade = { ...cidade, id: 'c2', countryName: null, countryIso2: null, latitude: null, longitude: null, coverStorageKey: null, isRelevant: false };
const pagina = (items: unknown[]) => ({ items, total: 120, page: 1, pageSize: 50 });
const arquivo = { target: { files: [new File(['x'], 'capa.png')] } };
const semArquivo = { target: { files: [] } };

descreverCenario('PaisesListPage', {
  tipo: PaisesListPage,
  dados: { '/countries': pagina([pais, paisSemNada]) },
  acoes: [
    (c) => {
      expect(c.totalPaginas()).toBe(3);
      c.carregar(2);
      c.abrir(pais);
      c.novo();
      expect(c.urlCapa(pais)).toContain('/countries/p1/cover');
      expect(c.urlCapa(paisSemNada)).toBeNull();
      expect(c.urlBandeira(pais)).toContain('/br.png');
      expect(c.urlBandeira(paisSemNada)).toBeNull();
      expect(c.urlBandeira({ ...pais, iso2: '1!' })).toBeNull();
    },
  ],
});

descreverCenario('PaisDetailPage (novo)', {
  tipo: PaisDetailPage,
  dados: { '/countries': pais },
  acoes: [
    (c) => c.salvar(),
    (c) => {
      c.formulario.patchValue({ name: 'Brasil', iso2: 'BR' });
      c.salvar();
    },
    (c) => c.enviarCapa(arquivo),
    (c) => expect(c.urlCapa()).toBeNull(),
  ],
});

descreverCenario('PaisDetailPage (existente)', {
  tipo: PaisDetailPage,
  providers: [rotaCom({ id: 'p1' })],
  antes: () => TestBed.inject(GeografiaCacheService).registrarPais(pais),
  dados: { '/cities': pagina([cidade]), '/countries/': pais },
  acoes: [
    (c) => expect(c.urlCapa()).toContain('/cover'),
    (c) => c.salvar(),
    (c) => c.enviarCapa(arquivo),
    (c) => c.enviarCapa(semArquivo),
    (c) => c.abrirCidade(cidade),
  ],
});

descreverCenario('PaisDetailPage (não encontrado)', {
  tipo: PaisDetailPage,
  providers: [rotaCom({ id: 'zzz' })],
  acoes: [(c) => expect(c.naoEncontrado()).toBe(true)],
});

descreverCenario('PaisDetailPage (sem iso)', {
  tipo: PaisDetailPage,
  providers: [rotaCom({ id: 'p2' })],
  antes: () => TestBed.inject(GeografiaCacheService).registrarPais(paisSemNada),
  dados: { '/cities': pagina([]) },
  acoes: [(c) => expect(c.urlCapa()).toBeNull()],
});

descreverCenario('CidadesListPage', {
  tipo: CidadesListPage,
  dados: { '/cities': pagina([cidade, cidadeSemNada]) },
  acoes: [
    (c) => {
      expect(c.totalPaginas()).toBe(3);
      c.carregar(2);
      c.abrir(cidade);
      c.novo();
      expect(c.urlCapa(cidade)).toContain('/cities/c1/cover');
      expect(c.urlCapa(cidadeSemNada)).toBeNull();
      expect(c.urlBandeira(cidade)).toContain('/br.png');
      expect(c.urlBandeira(cidadeSemNada)).toBeNull();
      expect(c.urlBandeira({ ...cidade, countryIso2: 'abc' })).toBeNull();
    },
  ],
});

descreverCenario('CidadeDetailPage (nova)', {
  tipo: CidadeDetailPage,
  dados: { '/countries': pagina([pais]), '/cities': cidade },
  acoes: [
    (c) => c.salvar(),
    (c) => {
      c.formulario.patchValue({ name: 'Rio' });
      c.salvar();
    },
    (c) => {
      vi.useFakeTimers();
      c.aoDigitarPais('bra');
      c.aoDigitarPais('brasil');
      vi.advanceTimersByTime(300);
      vi.useRealTimers();
    },
    (c) => c.aoDigitarPais('  '),
    (c) => {
      c.escolherPais(pais);
      expect(c.paisEscolhido()).toEqual({ id: 'p1', name: 'Brasil' });
      c.salvar();
    },
    (c) => c.enviarCapa(arquivo),
    (c) => expect(c.urlCapa()).toBeNull(),
  ],
});

descreverCenario('CidadeDetailPage (existente)', {
  tipo: CidadeDetailPage,
  providers: [rotaCom({ id: 'c1' })],
  antes: () => TestBed.inject(GeografiaCacheService).registrarCidade(cidade),
  dados: { '/cities/': cidade },
  acoes: [
    (c) => expect(c.urlCapa()).toContain('/cover'),
    (c) => c.salvar(),
    (c) => c.enviarCapa(arquivo),
    (c) => c.enviarCapa(semArquivo),
  ],
});

descreverCenario('CidadeDetailPage (sem dados opcionais)', {
  tipo: CidadeDetailPage,
  providers: [rotaCom({ id: 'c2' })],
  antes: () => TestBed.inject(GeografiaCacheService).registrarCidade({ ...cidadeSemNada, isPopular: undefined as never, popularSort: undefined as never }),
  acoes: [(c) => expect(c.urlCapa()).toBeNull()],
});

descreverCenario('CidadeDetailPage (não encontrada)', {
  tipo: CidadeDetailPage,
  providers: [rotaCom({ id: 'zzz' })],
  acoes: [(c) => expect(c.naoEncontrado()).toBe(true)],
});
