import { TestBed } from '@angular/core/testing';
import { comDialogo, descreverCenario } from '../../../testing/harness';
import { PlanoFormDialog } from './plano-form-dialog';
import type { CorpoPlano, Plano } from './planos-api.service';
import { PlanosPage } from './planos-page/planos-page';

const pago: Plano = {
  id: 'p1', code: 'pro', name: 'Pro', description: 'd', isFree: false, isActive: true, temPrecoAtivo: true,
  preco: { currency: 'BRL', billingPeriod: 'monthly', amount: 20, durationDays: 30, isActive: true },
  features: [{ key: 'a', value: '1' }],
};
const gratis: Plano = { ...pago, id: 'p2', code: 'free', isFree: true, preco: null, features: [] };
const semPreco: Plano = { ...pago, id: 'p3', preco: null, isActive: false };
const corpo: CorpoPlano = { code: 'x', name: 'X', isFree: true, billingPeriod: 'free', features: [] };

descreverCenario('PlanosPage', {
  tipo: PlanosPage,
  dados: { '/plans': [pago, gratis, semPreco] },
  resultadoModal: corpo,
  acoes: [(c) => c.abrirFormulario(null), (c) => c.abrirFormulario(pago), (c) => c.alternarAtivo(pago)],
});

describe('PlanoFormDialog', () => {
  it('novo plano: valida, adiciona/remove features e devolve o corpo (pago)', () => {
    const { close } = comDialogo({ plano: null });
    const c = TestBed.createComponent(PlanoFormDialog).componentInstance as any;
    c.confirmar();
    expect(close).not.toHaveBeenCalled();
    c.formulario.patchValue({ code: 'pro', name: 'Pro', amount: 10 });
    c.adicionarFeature();
    c.adicionarFeature();
    c.formulario.controls.features.at(0).setValue({ key: 'k', value: 'v' });
    c.removerFeature(1);
    c.confirmar();
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ code: 'pro', isFree: false, billingPeriod: 'monthly', amount: 10, features: [{ key: 'k', value: 'v' }] }));
    c.cancelar();
    expect(close).toHaveBeenLastCalledWith(undefined);
  });

  it('plano gratuito não envia preço', () => {
    const { close } = comDialogo({ plano: gratis });
    const c = TestBed.createComponent(PlanoFormDialog).componentInstance as any;
    expect(c.editando).toBe(true);
    c.confirmar();
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ isFree: true, billingPeriod: 'free', currency: undefined, amount: undefined }));
  });

  it('edita plano com features existentes', () => {
    const { close } = comDialogo({ plano: pago });
    const c = TestBed.createComponent(PlanoFormDialog).componentInstance as any;
    c.confirmar();
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ features: [{ key: 'a', value: '1' }], billingPeriod: 'monthly' }));
  });
});
