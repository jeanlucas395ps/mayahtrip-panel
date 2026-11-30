import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { TestBed } from '@angular/core/testing';
import { configurar, descreverCenario } from '../../../testing/harness';
import { FinanceiroPage } from './financeiro-page/financeiro-page';

const painel = {
  currencies: [{ currency: 'BRL', paid: 10, pending: 2, refunded: 1, net: 9 }, { currency: 'USD', paid: 3, pending: 0, refunded: 0, net: 3 }],
  subscriptions: [{ status: 'active', total: 4 }, { status: 'past_due', total: 1 }],
  months: [
    { currency: 'BRL', month: 1, total: 5 },
    { currency: 'BRL', month: 2, total: 7, projected: true },
    { currency: 'BRL', month: 3, total: 9, projected: true },
    { currency: 'USD', month: 1, total: 2 },
    { currency: 'USD', month: 13, total: 2 },
  ],
};

descreverCenario('FinanceiroPage', {
  tipo: FinanceiroPage,
  providers: [provideNoopAnimations()],
  dados: { '/platform/finance': painel },
  acoes: [
    (c) => {
      expect(c.serieMensal().length).toBe(3);
      expect(c.esquema().domain.length).toBe(4);
      expect(c.rotuloDoStatus('active')).toBeTruthy();
      c.ano.set(2025);
      c.carregar();
    },
  ],
});

describe('FinanceiroPage sem dados', () => {
  it('série mensal vazia antes de carregar', () => {
    configurar();
    const c = TestBed.createComponent(FinanceiroPage).componentInstance as any;
    expect(c.serieMensal()).toEqual([]);
    expect(c.esquema().domain).toEqual([]);
  });
});
