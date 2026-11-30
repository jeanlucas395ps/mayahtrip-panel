import { descreverCenario } from '../../../testing/harness';
import { ProPromocionalPage } from './pro-promocional-page/pro-promocional-page';

const usuario = { id: 'u1', name: 'Maria', username: 'm', email: 'm@x.com', status: 'active' };

descreverCenario('ProPromocionalPage', {
  tipo: ProPromocionalPage,
  dados: {
    '/promo': [{ id: 'g1', email: 'a@x.com', userName: 'Ana', startsAt: '2026-01-01T00:00:00Z', endsAt: '2026-02-01T00:00:00Z', revokedAt: null }],
    '/users': [usuario],
  },
  acoes: [
    (c) => {
      vi.useFakeTimers();
      c.aoDigitar('mar');
      c.aoDigitar('maria');
      vi.advanceTimersByTime(300);
      vi.useRealTimers();
    },
    (c) => c.aoDigitar(''),
    (c) => c.conceder(usuario),
    (c) => c.revogar({ id: 'g1' }),
  ],
});
