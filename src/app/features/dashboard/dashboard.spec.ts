import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { descreverCenario } from '../../../testing/harness';
import type { ResumoPainel } from './dashboard-api.service';
import { DashboardPage } from './dashboard-page/dashboard-page';

const resumo: ResumoPainel = {
  totals: { trips: 1, users: 2, admins: 3, itineraries: 4, agents: 5 },
  users: [{ day: '2026-01-01', total: 2 }],
  trips: [{ day: '2026-01-01', total: 1 }],
  acquisitions: { free: 3, pro: 1 },
  activePro: 1,
  queues: { itinerary: { pending: 1, processing: 0, failed: 2 }, notification: { pending: 0, processing: 0, failed: 0 }, ingestion: { pending: 0, processing: 1, failed: 0 } },
  workers: { itinerary: 'running', notification: 'stopped', ingestion: '' },
};

descreverCenario('DashboardPage', {
  tipo: DashboardPage,
  providers: [provideNoopAnimations()],
  dados: { '/platform/dashboard': resumo },
  acoes: [
    (c) => {
      expect(c.serieNovos().length).toBe(2);
      expect(c.serieAquisicoes().length).toBe(2);
      expect(c.contagemDaFila('itinerary').failed).toBe(2);
      expect(c.tomDoWorker('itinerary')).toBe('sucesso');
      expect(c.tomDoWorker('notification')).toBe('erro');
      expect(c.statusDoWorker('ingestion')).toBe('');
      expect(c.rotuloDaFila('itinerary')).toBeTruthy();
      c.carregar();
    },
  ],
});

describe('DashboardPage sem resumo', () => {
  it('séries vazias e fila nula antes de carregar', async () => {
    const { TestBed } = await import('@angular/core/testing');
    const { configurar } = await import('../../../testing/harness');
    configurar();
    const c = TestBed.createComponent(DashboardPage).componentInstance as any;
    expect(c.serieNovos()).toEqual([]);
    expect(c.serieAquisicoes()).toEqual([]);
    expect(c.contagemDaFila('itinerary')).toBeNull();
    expect(c.statusDoWorker('itinerary')).toBe('');
  });
});
