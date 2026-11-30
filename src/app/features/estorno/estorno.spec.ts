import { descreverCenario } from '../../../testing/harness';
import { EstornoPage } from './estorno-page/estorno-page';

const item = { id: 's1', userName: 'Ana', code: 'pro', paidAt: '2026-01-01T00:00:00Z' };

descreverCenario('EstornoPage', {
  tipo: EstornoPage,
  dados: { '/refund-windows': { trialDays: 7, duplicateDays: 20 }, '/refunds/eligible': [item] },
  acoes: [
    (c) => c.estornar(item, 'trial'),
    (c) => c.estornar(item, 'duplicate_charge'),
    (c) => c.salvarJanelas(),
    (c) => {
      c.formularioJanelas.setValue({ trialDays: 0, duplicateDays: 0 });
      c.salvarJanelas();
      c.formularioJanelas.setValue({ trialDays: 5, duplicateDays: 6 });
      c.salvarJanelas();
    },
  ],
});
