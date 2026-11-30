import { descreverCenario } from '../../../testing/harness';
import { PagamentosPage } from './pagamentos-page/pagamentos-page';

const base = { id: 'p', amount: '10.00', currency: 'BRL', status: 'paid', providerPaymentId: 'x', paidAt: '2026-01-01T00:00:00Z', createdAt: '2026-01-01T00:00:00Z', email: 'a@x.com', code: 'pro' };

descreverCenario('PagamentosPage', {
  tipo: PagamentosPage,
  dados: { '/payments': ['paid', 'pending', 'failed', 'refunded', 'outro'].map((status, i) => ({ ...base, id: `p${i}`, status, paidAt: i % 2 ? null : base.paidAt })) },
  acoes: [
    (c) => {
      expect([c.totalPago(), c.totalPendente(), c.totalFalhou(), c.totalEstornado()]).toEqual([1, 1, 1, 1]);
      expect(c.tomDoStatus('paid')).toBe('sucesso');
      expect(c.tomDoStatus('zzz')).toBe('neutro');
      c.filtros.patchValue({ status: 'paid', email: 'a', from: '2026-01-01', to: '2026-02-01' });
      c.carregar();
    },
  ],
});
