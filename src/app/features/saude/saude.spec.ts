import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestBed } from '@angular/core/testing';
import { configurar, descreverCenario } from '../../../testing/harness';
import { SaudePage } from './saude-page/saude-page';

const saude = {
  services: [{ name: 'api', status: 'saudavel', detail: null }, { name: 'db', status: 'degradado', detail: 'lento' }, { name: 'cache', status: 'fora', detail: null }],
  host: { cpu: 10, memory: 20, disk: null, containerCpu: 5, containerMemory: null },
  integration: [{ provider: 'asaas', failed: 1, total: 10 }],
  apiErrors: [],
  integrationFailures: [{ id: 'f1', provider: 'asaas', operation: 'op', createdAt: '2026-01-01T00:00:00Z' }],
  flows: [{ id: 'fl', name: 'fluxo', status: 'saudavel', detail: 'ok' }],
  workers: { itinerary: 'running' },
};

descreverCenario('SaudePage', {
  tipo: SaudePage,
  providers: [provideNoopAnimations()],
  dados: { '/platform/health': saude },
  acoes: [
    (c) => {
      expect(c.tomDoStatus('saudavel')).toBe('sucesso');
      expect(c.tomDoStatus('degradado')).toBe('aviso');
      expect(c.tomDoStatus('fora')).toBe('erro');
      expect(c.rotuloDoStatus('fora')).toBeTruthy();
      expect(c.gaugesHost().length).toBe(2);
      expect(c.gaugesContainer().length).toBe(1);
      expect(c.workersLista({ a: 'b' })).toEqual([{ nome: 'a', status: 'b' }]);
      c.carregar();
    },
  ],
});

describe('SaudePage sem dados', () => {
  it('gauges vazios antes de carregar', () => {
    configurar();
    const c = TestBed.createComponent(SaudePage).componentInstance as any;
    expect(c.gaugesHost()).toEqual([]);
    expect(c.gaugesContainer()).toEqual([]);
  });
});
