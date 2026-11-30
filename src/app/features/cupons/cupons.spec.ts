import { descreverCenario } from '../../../testing/harness';
import { CuponsPage } from './cupons-page/cupons-page';

const cupom = { id: 'c1', code: 'PROMO', freeDays: 30, validUntil: '2026-12-31', isActive: true };

descreverCenario('CuponsPage', {
  tipo: CuponsPage,
  dados: { '/coupons': [cupom, { ...cupom, id: 'c2', validUntil: null, isActive: false }] },
  acoes: [
    (c) => c.salvar(),
    (c) => {
      c.formulario.patchValue({ code: 'NOVO', freeDays: 10 });
      c.salvar();
    },
    (c) => {
      c.editar(cupom);
      expect(c.editandoId()).toBe('c1');
      c.salvar();
    },
    (c) => {
      c.editar({ ...cupom, validUntil: null });
      c.cancelarEdicao();
      expect(c.editandoId()).toBeNull();
    },
    (c) => c.excluir(cupom),
  ],
});
