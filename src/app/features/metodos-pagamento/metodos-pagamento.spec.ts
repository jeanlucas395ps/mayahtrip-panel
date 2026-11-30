import { descreverCenario } from '../../../testing/harness';
import { MetodosPagamentoPage } from './metodos-pagamento-page/metodos-pagamento-page';

const lista = [{ method: 'pix', isEnabled: true }, { method: 'boleto', isEnabled: false }];

descreverCenario('MetodosPagamentoPage', {
  tipo: MetodosPagamentoPage,
  dados: { '/payment-methods': lista },
  acoes: [(c) => c.alternar(lista[0]), (c) => c.alternar(lista[1])],
});
