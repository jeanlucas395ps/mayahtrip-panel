import { descreverCenario } from '../../../testing/harness';
import { AjustesPage } from './ajustes-page/ajustes-page';

descreverCenario('AjustesPage', {
  tipo: AjustesPage,
  dados: {
    '/platform/settings': [{ key: 'k', value: 3, description: 'd', min: 1, max: 9 }],
    '/platform/flags/': { id: 'f1', flagKey: 'nova', description: null, isEnabled: true },
    '/platform/flags': [{ id: 'f1', flagKey: 'nova', description: null, isEnabled: false }],
  },
  acoes: [
    (c) => {
      expect(c.valorDe('k')).toBe(3);
      expect(c.valorDe('nao-existe')).toBe(0);
      c.aoMudarValor('k', '7');
      expect(c.valorDe('k')).toBe(7);
      c.salvarAjuste({ key: 'k', value: 3, description: 'd', min: 1, max: 9 });
    },
    (c) => c.criarFlag(),
    (c) => {
      c.formularioFlag.setValue({ flagKey: 'minha.flag', description: 'desc' });
      c.criarFlag();
    },
    (c) => c.alternarFlag({ id: 'f1', flagKey: 'nova', description: null, isEnabled: false }),
  ],
});
