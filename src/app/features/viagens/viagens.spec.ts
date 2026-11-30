import { TestBed } from '@angular/core/testing';
import { configurar, descreverCenario, rotaCom } from '../../../testing/harness';
import { ViagemDetailPage } from './viagem-detail-page/viagem-detail-page';
import type { Viagem } from './viagens-api.service';
import { ViagensPage } from './viagens-page/viagens-page';

const viagem: Viagem = {
  id: 'v1', title: 'Europa', ownerName: 'Ana', ownerEmail: 'a@x.com', destinations: ['Paris', 'Roma'], startDate: '2026-05-01', endDate: '2026-05-10', durationDays: 10,
  status: 'upcoming', startMode: 'dates', isActive: true, visibility: 'public', participants: [{ displayName: 'Ana', partyKind: 'user', role: null }, { displayName: 'Bia', partyKind: 'guest', role: 'amiga' }],
  description: 'desc', adultCount: 2, childCount: 1, budgetAmount: '1000', budgetCurrency: 'BRL', hasCover: false,
};

descreverCenario('ViagensPage', {
  tipo: ViagensPage,
  dados: { '/trips': [viagem, { ...viagem, id: 'v2', status: 'happening' }] },
  acoes: [
    (c) => {
      expect(c.tomDoStatus('happening')).toBe('sucesso');
      expect(c.tomDoStatus('upcoming')).toBe('info');
      expect(c.tomDoStatus('finished')).toBe('neutro');
      expect(c.tomDoStatus('x')).toBe('aviso');
      expect(c.rotuloDoStatus('upcoming')).toBeTruthy();
      c.abrirFicha(viagem);
      c.soAtivas.set(true);
      c.soPublicas.set(true);
      c.carregar();
    },
  ],
});

const roteiro = {
  id: 'r1',
  days: [
    {
      id: 'd1', dayNumber: 1, date: '2026-05-01', title: 'Chegada', destinationId: null,
      stops: [
        { id: 's1', placeId: null, title: 'Torre', sortOrder: 1, startTime: '10:00', durationMinutes: 90, done: true },
        { id: 's2', placeId: null, title: null, sortOrder: 2, startTime: null, durationMinutes: null, done: false },
      ],
      transfers: [{ id: 't1', fromStopId: 's1', toStopId: 's2', transportType: 'metro', durationSeconds: 600 }, { id: 't2', fromStopId: null, toStopId: null, transportType: null, durationSeconds: null }],
    },
    { id: 'd2', dayNumber: 2, date: null, title: null, destinationId: null, stops: [], transfers: [] },
  ],
};
const gastos = {
  currency: 'BRL', total: 100, budgetAmount: 500, budgetCurrency: null, categories: [],
  balances: [{ participantId: 'p1', displayName: 'Ana', net: 10 }], settlements: [],
  expenses: [{
    id: 'e1', title: 'Jantar', description: null, categoryId: 'c', categorySlug: 'food', categoryName: 'Comida', amountOriginal: 50, currencyOriginal: 'EUR', amountDisplay: 50,
    expenseDate: null, context: 'trip', isEstimate: false, paidByParticipantId: 'p1', paidByName: 'Ana', hasReceipt: false, splits: [],
  }],
};
const documentos = {
  documents: [{ id: 'd1', name: 'Passagem', documentType: null, mimeType: null, fileSize: 500 }, { id: 'd2', name: 'Seguro', documentType: null, mimeType: null, fileSize: 5000 }, { id: 'd3', name: 'Mapa', documentType: null, mimeType: null, fileSize: 5000000 }, { id: 'd4', name: 'Sem tamanho', documentType: null, mimeType: null, fileSize: null }],
  links: [{ id: 'l1', title: 'Site', url: 'http://x', description: null }],
};
const mala = {
  bags: [
    { participantId: 'p1', displayName: 'Ana', mine: true, canEdit: true, viewers: [], items: [{ id: 'i1', categoryId: 'c', categoryName: 'Roupas', name: 'Camiseta', quantity: 2, isPacked: true, notes: null }, { id: 'i2', categoryId: 'c', categoryName: 'Roupas', name: 'Meia', quantity: 1, isPacked: false, notes: null }] },
    { participantId: 'p2', displayName: 'Bia', mine: false, canEdit: false, viewers: [], items: [] },
  ],
};
const compras = {
  items: [
    { id: 'c1', name: 'Souvenir', quantity: 1, estimatedPrice: 10, currency: null, storeName: 'Loja', url: null, isPurchased: true, expenseId: null },
    { id: 'c2', name: 'Chocolate', quantity: 2, estimatedPrice: null, currency: 'EUR', storeName: null, url: null, isPurchased: false, expenseId: null },
  ],
};

descreverCenario('ViagemDetailPage', {
  tipo: ViagemDetailPage,
  providers: [rotaCom({ id: 'v1' })],
  dados: {
    '/itinerary': roteiro,
    '/expenses': gastos,
    '/documents': documentos,
    '/packing': mala,
    '/shopping': compras,
    '/visibility': { ...viagem, visibility: 'private' },
    '/trips/v1': viagem,
  },
  acoes: [
    (c) => c.alternarAtiva(),
    (c) => c.alternarVisibilidade(),
    (c) => c.alternarVisibilidade(),
    (c) => c.excluir(),
    (c) => {
      expect(c.tomDoStatus('happening')).toBe('sucesso');
      expect(c.tomDoStatus('upcoming')).toBe('info');
      expect(c.tomDoStatus('finished')).toBe('neutro');
      expect(c.tomDoStatus('x')).toBe('aviso');
      expect(c.rotuloDoStatus('upcoming')).toBeTruthy();
      expect(c.rotuloDoModo('dates')).toBeTruthy();
      expect(c.formatarMinutos(null)).toBe('—');
      expect(c.formatarMinutos(30)).toBe('30min');
      expect(c.formatarMinutos(120)).toBe('2h');
      expect(c.formatarMinutos(90)).toBe('1h 30min');
      expect(c.formatarValor(10, 'BRL')).toContain('10');
      expect(c.formatarValor(10, 'XX')).toBe('XX 10.00');
      expect(c.formatarViajantes(2, 0)).toContain('2');
      expect(c.formatarViajantes(2, 1)).toContain('1');
      expect(c.contarProntos(mala.bags[0].items)).toBe('1/2');
      expect(c.formatarBytes(null)).toBe('—');
      expect(c.formatarBytes(10)).toBe('10 B');
      expect(c.formatarBytes(2048)).toBe('2.0 KB');
      expect(c.formatarBytes(3 * 1024 * 1024)).toBe('3.0 MB');
    },
  ],
});

describe('ViagemDetailPage', () => {
  it('mostra não encontrada em 404 e ignora ações sem viagem', async () => {
    const http = configurar([rotaCom({ id: 'zz' })]);
    const fx = TestBed.createComponent(ViagemDetailPage);
    fx.detectChanges();
    http.expectOne((r) => r.url.endsWith('/trips/zz')).flush({}, { status: 404, statusText: 'nf' });
    fx.detectChanges();
    const c = fx.componentInstance as any;
    expect(c.naoEncontrada()).toBe(true);
    c.alternarAtiva();
    c.alternarVisibilidade();
    await c.excluir();
    http.expectNone(() => true);
  });

  it('detalhes que falham viram seções vazias', () => {
    const http = configurar([rotaCom({ id: 'v1' })]);
    const fx = TestBed.createComponent(ViagemDetailPage);
    fx.detectChanges();
    http.expectOne((r) => r.url.endsWith('/trips/v1')).flush(viagem);
    for (const req of http.match(() => true)) req.flush({}, { status: 500, statusText: 'x' });
    fx.detectChanges();
    expect((fx.componentInstance as any).roteiro()).toBeNull();
    expect((fx.nativeElement as HTMLElement).textContent).toBeTruthy();
  });
});
