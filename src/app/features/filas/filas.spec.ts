import { descreverCenario } from '../../../testing/harness';
import { FilasPage } from './filas-page/filas-page';

const fila = (status: string) => ({
  pending: 1, processing: 2, failed: 3,
  jobs: [{ id: 'j1', status, createdAt: '2026-01-01T00:00:00Z' }, { id: 'j2', status: 'failed', createdAt: '2026-01-01T00:00:00Z' }],
});

descreverCenario('FilasPage', {
  tipo: FilasPage,
  dados: {
    '/platform/queues': {
      workers: { itinerary: 'ok', notification: 'ok', ingestion: 'ok' },
      itinerary: fila('processing'),
      notification: fila('pending'),
      ingestion: { pending: 0, processing: 0, failed: 0, jobs: [] },
    },
  },
  acoes: [
    (c) => c.limpar('itinerary', 'pending'),
    (c) => c.limpar('notification', 'processing'),
    (c) => c.reenviarFalhos('itinerary'),
    (c) => c.esvaziarFalhos('itinerary'),
    (c) => c.reenviarJob('itinerary', 'j1'),
    (c) => c.excluirJob('itinerary', 'j1'),
    (c) => c.falharJob('j1'),
  ],
});
