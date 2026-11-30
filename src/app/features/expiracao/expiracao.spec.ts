import { descreverCenario } from '../../../testing/harness';
import { ExpiracaoPage } from './expiracao-page/expiracao-page';

descreverCenario('ExpiracaoPage', {
  tipo: ExpiracaoPage,
  dados: {
    '/platform/subscription-expiry': [
      { id: '1', jobName: 'job', status: 'success', startedAt: '2026-01-01T00:00:00Z', finishedAt: '2026-01-01T00:01:00Z', result: null },
      { id: '2', jobName: 'job', status: 'failed', startedAt: '2026-01-02T00:00:00Z', finishedAt: null, result: null },
      { id: '3', jobName: 'job', status: 'running', startedAt: '2026-01-03T00:00:00Z', finishedAt: null, result: null },
    ],
  },
  acoes: [
    (c) => {
      expect(c.tomDoStatus('success')).toBe('sucesso');
      expect(c.tomDoStatus('failed')).toBe('erro');
      expect(c.tomDoStatus('x')).toBe('info');
    },
    (c) => c.executarAgora(),
  ],
});
