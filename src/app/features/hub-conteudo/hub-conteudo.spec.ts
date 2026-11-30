import { TestBed } from '@angular/core/testing';
import { configurar, descreverCenario } from '../../../testing/harness';
import type { FonteIngestao, ItemIngestao } from './hub-conteudo-api.service';
import { FontesPage } from './fontes-page/fontes-page';
import { HubConteudoPage } from './hub-conteudo-page/hub-conteudo-page';
import { ItensPage } from './itens-page/itens-page';

const fonte: FonteIngestao = {
  id: 'f1', name: 'Fonte', provider: null, sourceType: 'api', isActive: true, licenseLabel: 'cc', canStore: true, canRepublish: false,
  rateLimitPerMinute: null, termsUrl: null, notes: null,
};
const item: ItemIngestao = { id: 'i1', title: 'Item', status: 'discovered', originalUrl: 'http://x', placeId: null, sourceName: 'Fonte', publicationId: null };
const STATUS = ['discovered', 'processing', 'ai_validated', 'pending_review', 'failed', 'removal_requested'] as const;

descreverCenario('FontesPage', {
  tipo: FontesPage,
  dados: { '/ingestion/sources': [fonte, { ...fonte, id: 'f2', isActive: false, rateLimitPerMinute: 5, termsUrl: 'http://t', notes: 'n' }] },
  acoes: [
    (c) => c.alternarAtiva(fonte),
    (c) => {
      c.formularioDe('f2').patchValue({ rateLimitPerMinute: 10 });
      c.salvarPolitica({ ...fonte, id: 'f2' });
    },
    (c) => c.salvarPolitica(fonte),
  ],
});

descreverCenario('ItensPage', {
  tipo: ItensPage,
  dados: {
    '/ingestion/items': STATUS.map((status, i) => ({ ...item, id: `i${i}`, status, placeId: i % 2 ? 'l1' : null })),
    '/content-reviews': { id: 'r1' },
  },
  acoes: [
    (c) => {
      STATUS.forEach((s) => expect(c.tomDoStatus(s)).toBeTruthy());
      c.filtroStatus.set('failed');
      expect(c.itensFiltrados.length).toBe(1);
      c.filtroStatus.set('');
      expect(c.itensFiltrados.length).toBe(6);
    },
    (c) => c.abrir(item),
    (c) => c.mudarStatus(item, 'failed'),
    (c) => c.vincularLugar(item),
    (c) => {
      c.formularioLugar.setValue({ placeId: 'l1' });
      c.vincularLugar(item);
    },
    (c) => c.salvarLicenca(item),
    (c) => {
      c.formularioLicenca.setValue({ licenseName: 'CC', licenseUrl: 'u', attribution: 'a' });
      c.salvarLicenca(item);
    },
    (c) => c.decidir('approved'),
    (c) => c.abrirRevisao(item),
    (c) => c.decidir('approved'),
    (c) => c.abrirRevisao(item),
    (c) => c.fechar(),
    (c) => c.abrir({ ...item, placeId: 'l1' }),
  ],
});

describe('HubConteudoPage', () => {
  it('alterna entre as abas de fontes e itens', () => {
    const http = configurar();
    const fx = TestBed.createComponent(HubConteudoPage);
    fx.detectChanges();
    const el = fx.nativeElement as HTMLElement;
    expect(el.querySelector('app-fontes-page')).toBeTruthy();
    (fx.componentInstance as any).aba.set('itens');
    fx.detectChanges();
    expect(el.querySelector('app-itens-page')).toBeTruthy();
    http.match(() => true).forEach((r) => r.flush([]));
  });
});
