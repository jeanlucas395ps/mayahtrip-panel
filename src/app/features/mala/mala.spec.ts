import { descreverCenario } from '../../../testing/harness';
import { MalaPage } from './mala-page/mala-page';

const lista = [
  {
    id: 'c1', name: 'Roupas', sortOrder: 1, isActive: true,
    items: [{ id: 'i1', name: 'Camiseta', description: null, sortOrder: 1, isDefault: true }, { id: 'i2', name: 'Meia', description: 'par', sortOrder: 2, isDefault: false }],
  },
  { id: 'c2', name: 'Higiene', sortOrder: 2, isActive: false, items: [] },
];

descreverCenario('MalaPage', {
  tipo: MalaPage,
  dados: { '/packing': lista },
  acoes: [
    (c) => {
      c.alternarExpandida('c1');
      expect(c.expandidas().has('c1')).toBe(true);
      c.alternarExpandida('c1');
      expect(c.expandidas().has('c1')).toBe(false);
    },
    (c) => {
      const categoria = c.categorias.at(0);
      expect(c.itensDe(categoria).length).toBe(2);
      c.salvarCategoria(categoria);
    },
    (c) => {
      const categoria = c.categorias.at(0);
      c.salvarItem('c1', c.itensDe(categoria).at(0));
    },
  ],
});
