import { TestBed } from '@angular/core/testing';
import { configurar, descreverCenario, rotaCom } from '../../../testing/harness';
import { LugarDetailPage } from './lugar-detail-page/lugar-detail-page';
import type { CategoriaLugar, LugarCompleto } from './lugares-api.service';
import { LugaresListPage } from './lugares-list-page/lugares-list-page';

const resumo = { id: 'l1', slug: 'cristo', name: 'Cristo', status: 'active', cityName: 'Rio' };
const pagina = { items: [resumo, { ...resumo, id: 'l2', status: 'archived', cityName: null }], total: 45, page: 1, pageSize: 20 };

descreverCenario('LugaresListPage', {
  tipo: LugaresListPage,
  dados: { '/places': pagina },
  acoes: [
    (c) => {
      expect(c.totalPaginas()).toBe(3);
      expect(c.tomDoStatus('active')).toBe('sucesso');
      expect(c.tomDoStatus('archived')).toBe('neutro');
      expect(c.rotuloDoStatus('active')).toBeTruthy();
      c.abrir(resumo);
      c.novo();
      c.status.set('active');
      c.busca.set('cri');
      c.carregar(2);
    },
  ],
});

const lugar: LugarCompleto = {
  id: 'l1', slug: 'cristo', name: 'Cristo', description: 'desc', cityId: 'c1', latitude: -22, longitude: -43, websiteUrl: 'http://x', phone: '123', status: 'active',
  translations: [{ locale: 'en', name: 'Christ', description: 'd' }],
  categoryIds: ['cat1'],
  addresses: [{ line1: 'Rua', neighborhood: 'Centro', postalCode: '1', cityId: 'c1' }],
  openingHours: [{ weekday: 1, openingTime: '09:00', closingTime: '18:00', isClosed: false }, { weekday: 2, openingTime: null, closingTime: null, isClosed: true }],
  prices: [{ currency: 'BRL', priceLevel: 2, minimumPrice: 1, maximumPrice: 5 }],
  visitInformation: [{ recommendedDurationMinutes: 60, bestTimeToVisit: 'manhã', accessibilityInformation: null }],
  externalReferences: [{ provider: 'google', externalId: 'x', externalUrl: null, providerMetadata: null }],
  averageRating: 4.5, totalReviews: 3,
  media: [{ id: 'm1', mediaType: 'image', attribution: null, sortOrder: 1 }],
};
const categorias: CategoriaLugar[] = [
  { id: 'cat1', slug: 'museu', parentId: null, translations: [{ locale: 'pt-BR', name: 'Museu' }] },
  { id: 'cat2', slug: 'parque', parentId: null, translations: [] },
];
const cidade = { id: 'c1', name: 'Rio', countryName: 'Brasil' };
const arquivo = { target: { files: [new File(['x'], 'a.png')] } };

descreverCenario('LugarDetailPage (novo)', {
  tipo: LugarDetailPage,
  dados: { '/place-categories': categorias, '/cities': [cidade, { id: 'c2', name: 'Sem país', countryName: null }], '/places': lugar },
  acoes: [
    (c) => c.salvar(),
    (c) => {
      c.formulario.patchValue({ name: 'Novo', slug: 'novo', latitude: 0, longitude: 0 });
      c.adicionarEndereco();
      c.adicionarHorario();
      c.adicionarPreco();
      c.adicionarVisita();
      c.adicionarReferencia();
      c.formulario.controls.translations.at(0).patchValue({ name: 'Nome pt', description: 'x' });
      c.formulario.controls.externalReferences.at(0).patchValue({ provider: 'g', externalId: '1', externalUrl: 'u' });
      c.formulario.controls.openingHours.at(0).patchValue({ isClosed: true });
      c.alternarCategoria('cat1');
      c.alternarCategoria('cat2');
      c.alternarCategoria('cat2');
      c.salvar();
    },
    (c) => {
      c.removerEndereco(0);
      c.removerHorario(0);
      c.removerPreco(0);
      c.removerVisita(0);
      c.removerReferencia(0);
    },
    (c) => {
      expect(c.nomeDaCategoria(categorias[0])).toBe('Museu');
      expect(c.nomeDaCategoria(categorias[1])).toBe('parque');
    },
    (c) => {
      vi.useFakeTimers();
      c.aoDigitarCidade('ri');
      c.aoDigitarCidade('rio');
      vi.advanceTimersByTime(300);
      vi.useRealTimers();
    },
    (c) => c.aoDigitarCidade(' '),
    (c) => {
      c.escolherCidade({ id: 'c1', name: 'Rio', countryName: 'Brasil' });
      expect(c.cidadeEscolhida().nome).toBe('Rio · Brasil');
      c.escolherCidade({ id: 'c2', name: 'Solo', countryName: null });
      expect(c.cidadeEscolhida().nome).toBe('Solo');
      c.limparCidade();
      expect(c.cidadeEscolhida()).toBeNull();
    },
    (c) => c.enviarMidia(arquivo),
    (c) => c.unificar(),
  ],
});

descreverCenario('LugarDetailPage (existente)', {
  tipo: LugarDetailPage,
  providers: [rotaCom({ id: 'l1' })],
  dados: { '/place-categories': categorias, '/places/l1': lugar },
  acoes: [
    (c) => c.salvar(),
    (c) => c.arquivar(),
    (c) => {
      c.origemUnificar.set(' l2 ');
      c.unificar();
    },
    (c) => c.enviarMidia(arquivo),
    (c) => c.enviarMidia({ target: { files: [] } }),
    (c) => c.removerMidia('m1'),
    (c) => expect(c.urlMidia('m1')).toContain('/catalog/places/l1/media/m1'),
    (c) => c.limparCidade(),
    (c) => c.salvar(),
  ],
});

describe('LugarDetailPage', () => {
  it('mostra não encontrado em 404', () => {
    const http = configurar([rotaCom({ id: 'zz' })]);
    const fx = TestBed.createComponent(LugarDetailPage);
    fx.detectChanges();
    http.expectOne((r) => r.url.endsWith('/place-categories')).flush([]);
    http.expectOne((r) => r.url.endsWith('/places/zz')).flush({}, { status: 404, statusText: 'nf' });
    fx.detectChanges();
    expect((fx.componentInstance as any).naoEncontrado()).toBe(true);
  });

  it('lugar sem tradução/cidade/coordenadas preenche o formulário com padrões', () => {
    const http = configurar([rotaCom({ id: 'l9' })]);
    const fx = TestBed.createComponent(LugarDetailPage);
    fx.detectChanges();
    http.expectOne((r) => r.url.endsWith('/place-categories')).flush([]);
    http.expectOne((r) => r.url.endsWith('/places/l9')).flush({ ...lugar, id: 'l9', description: null, cityId: null, latitude: null, longitude: null, websiteUrl: null, phone: null, translations: [], addresses: [], openingHours: [], prices: [], visitInformation: [], externalReferences: [], media: [] });
    fx.detectChanges();
    expect((fx.componentInstance as any).formulario.controls.translations.length).toBe(3);
  });
});
