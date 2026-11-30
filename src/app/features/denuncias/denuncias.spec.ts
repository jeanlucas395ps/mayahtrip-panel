import { TestBed } from '@angular/core/testing';
import { comDialogo, descreverCenario } from '../../../testing/harness';
import type { Denuncia } from './denuncias-api.service';
import { DenunciasPage } from './denuncias-page/denuncias-page';
import { JulgarDenunciaDialog } from './julgar-denuncia-dialog';

const denuncia: Denuncia = {
  id: 'd1', status: 'pending', category: 'spam', description: null, reporterId: 'r1', reporterName: 'Rita', target: 'post', targetId: 't1', createdAt: '2026-01-01T00:00:00Z',
};

descreverCenario('DenunciasPage', {
  tipo: DenunciasPage,
  dados: { '/reports': (['pending', 'reviewing', 'resolved', 'dismissed'] as const).map((status, i) => ({ ...denuncia, id: `d${i}`, status })) },
  resultadoModal: { decision: 'resolved', removeContent: true, deactivateAccount: false },
  acoes: [
    (c) => c.assumir(denuncia),
    (c) => c.julgar(denuncia),
    (c) => {
      expect(c.tomDoStatus('resolved')).toBe('erro');
      expect(c.tomDoStatus('dismissed')).toBe('neutro');
      expect(c.tomDoStatus('reviewing')).toBe('info');
      expect(c.tomDoStatus('pending')).toBe('aviso');
      expect(c.rotuloDoStatus('pending')).toBeTruthy();
      expect(c.rotuloDoAlvo('comment')).toBeTruthy();
      c.status.set('');
      c.carregar();
    },
  ],
});

describe('JulgarDenunciaDialog', () => {
  it('resolve com opções, dispensa sem efeitos e cancela', () => {
    const { close } = comDialogo({ denuncia });
    const c = TestBed.createComponent(JulgarDenunciaDialog).componentInstance as any;
    c.removerConteudo.set(true);
    c.desativarConta.set(true);
    c.motivo.set('  motivo ');
    c.resolver('resolved');
    expect(close).toHaveBeenLastCalledWith({ decision: 'resolved', removeContent: true, deactivateAccount: true, reason: 'motivo' });
    c.resolver('dismissed');
    expect(close).toHaveBeenLastCalledWith({ decision: 'dismissed', removeContent: false, deactivateAccount: false, reason: 'motivo' });
    c.cancelar();
    expect(close).toHaveBeenLastCalledWith(undefined);
  });
});
