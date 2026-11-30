import { descreverCenario } from '../../../testing/harness';
import type { Assinatura } from './assinaturas-api.service';
import { AssinaturasPage } from './assinaturas-page/assinaturas-page';

const base: Assinatura = {
  id: 's1', email: 'a@x.com', userName: 'Ana', code: 'pro', status: 'active', startedAt: '2026-01-01T00:00:00Z', endsAt: '2026-02-01T00:00:00Z',
  providerSubscriptionId: null, cancelAtPeriodEnd: false, refunded: false, coupon: false, promo: false,
};

descreverCenario('AssinaturasPage', {
  tipo: AssinaturasPage,
  dados: {
    '/subscriptions': ['active', 'trialing', 'past_due', 'cancelled', 'expired', 'outro'].map((status, i) => ({ ...base, id: `s${i}`, status })),
  },
  acoes: [
    (c) => {
      expect(c.totalAtivas()).toBe(1);
      expect(c.totalTeste()).toBe(1);
      expect(c.totalAtraso()).toBe(1);
      expect(c.totalCanceladas()).toBe(2);
      expect(c.tomDoStatus('active')).toBe('sucesso');
      expect(c.tomDoStatus('nada')).toBe('neutro');
      c.filtros.patchValue({ email: 'a', status: 'active', plan: 'pro', cancelled: true, refunded: true, provider: true });
      c.carregar();
    },
  ],
});
