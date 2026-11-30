import { TestBed } from '@angular/core/testing';
import { comDialogo, descreverCenario } from '../../../testing/harness';
import { AdminFormDialog } from './admin-form-dialog';
import type { Administrador } from './administradores-api.service';
import { AdministradoresPage } from './administradores-page/administradores-page';

const admin: Administrador = { id: 'a1', name: 'Ana Admin', email: 'ana@x.com', isActive: true };

descreverCenario('AdministradoresPage', {
  tipo: AdministradoresPage,
  dados: { '/administrators': [admin, { ...admin, id: 'a2', isActive: false }] },
  resultadoModal: { nome: 'Novo', email: 'n@x.com', senha: '12345678' },
  acoes: [
    (c) => c.abrirFormulario(null),
    (c) => c.abrirFormulario(admin),
    (c) => c.alternarAtivo(admin),
    (c) => c.excluir(admin),
  ],
});

describe('AdminFormDialog', () => {
  it('cria: exige senha e devolve o corpo ao confirmar', () => {
    const { close } = comDialogo({ administrador: null });
    const fx = TestBed.createComponent(AdminFormDialog);
    fx.detectChanges();
    const c = fx.componentInstance as any;
    c.confirmar();
    expect(close).not.toHaveBeenCalled();
    c.formulario.setValue({ nome: 'Nova', email: 'n@x.com', senha: '12345678' });
    c.confirmar();
    expect(close).toHaveBeenCalledWith({ nome: 'Nova', email: 'n@x.com', senha: '12345678' });
    c.cancelar();
    expect(close).toHaveBeenLastCalledWith(undefined);
  });

  it('edita: senha é opcional e omitida quando vazia', () => {
    const { close } = comDialogo({ administrador: admin });
    const fx = TestBed.createComponent(AdminFormDialog);
    fx.detectChanges();
    (fx.componentInstance as any).confirmar();
    expect(close).toHaveBeenCalledWith({ nome: 'Ana Admin', email: 'ana@x.com' });
  });
});
