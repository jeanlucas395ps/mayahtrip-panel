import { descreverCenario } from '../../../testing/harness';
import { LogsAsaasPage } from './logs-asaas-page/logs-asaas-page';

descreverCenario('LogsAsaasPage', {
  tipo: LogsAsaasPage,
  dados: {
    '/integration-logs': [
      { id: '1', provider: 'asaas', operation: 'op', status: 'success', responseCode: 200, errorMessage: null, createdAt: '2026-01-01T00:00:00Z' },
      { id: '2', provider: 'asaas', operation: 'op', status: 'failed', responseCode: null, errorMessage: 'x', createdAt: '2026-01-01T00:00:00Z' },
    ],
    '/asaas-events': [{ id: 'e1', eventType: 'PAYMENT', providerEventId: 'p1', createdAt: '2026-01-01T00:00:00Z', payload: {} }],
  },
  acoes: [
    (c) => {
      expect(c.tomDoStatus('success')).toBe('sucesso');
      expect(c.tomDoStatus('failed')).toBe('erro');
      expect(c.tomDoStatus('x')).toBe('neutro');
      c.aba.set('eventos');
    },
    (c) => c.aba.set('logs'),
  ],
});
