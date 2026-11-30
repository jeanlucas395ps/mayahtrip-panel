import { descreverCenario } from '../../../testing/harness';
import { LugaresRelevantesPage } from './lugares-relevantes-page/lugares-relevantes-page';

const relevante = { placeId: 'l1', name: 'Cristo', cityName: null, status: 'active', sortOrder: 1, totalReviews: 3 };

descreverCenario('LugaresRelevantesPage', {
  tipo: LugaresRelevantesPage,
  dados: {
    '/relevant-places': [relevante],
    '/places': { items: [{ id: 'l1', slug: 'a', name: 'A', status: 'active', cityName: null }, { id: 'l2', slug: 'b', name: 'B', status: 'active', cityName: 'Rio' }], total: 2, page: 1, pageSize: 20 },
  },
  acoes: [
    (c) => {
      vi.useFakeTimers();
      c.aoDigitar('cri');
      c.aoDigitar('cristo');
      vi.advanceTimersByTime(300);
      vi.useRealTimers();
    },
    (c) => c.aoDigitar(' '),
    (c) => c.adicionar({ id: 'l2', slug: 'b', name: 'B', status: 'active', cityName: 'Rio' }),
    (c) => c.remover(relevante),
  ],
});
