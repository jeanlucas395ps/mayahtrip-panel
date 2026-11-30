import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { configurar } from '../../../../testing/harness';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  it('não envia formulário inválido e envia o válido', () => {
    configurar();
    const dispatch = vi.spyOn(TestBed.inject(Store), 'dispatch');
    const fx = TestBed.createComponent(LoginPage);
    fx.detectChanges();
    const c = fx.componentInstance;
    c.enviar();
    expect(dispatch).not.toHaveBeenCalled();
    (c as any).formulario.setValue({ email: 'a@b.com', senha: 'x' });
    c.enviar();
    expect(dispatch).toHaveBeenCalledWith(AuthActions.entrarSolicitado({ email: 'a@b.com', senha: 'x' }));
  });

  it('mostra a mensagem traduzida de erro de entrada', () => {
    configurar();
    TestBed.inject(Store).dispatch(AuthActions.entrarFalhou({ mensagem: 'auth.erroEntrada' }));
    const fx = TestBed.createComponent(LoginPage);
    fx.detectChanges();
    expect((fx.nativeElement as HTMLElement).querySelector('.formulario__erro')).toBeTruthy();
  });

  it('submete pelo formulário do template', () => {
    configurar();
    const dispatch = vi.spyOn(TestBed.inject(Store), 'dispatch');
    const fx = TestBed.createComponent(LoginPage);
    fx.detectChanges();
    (fx.componentInstance as any).formulario.setValue({ email: 'a@b.com', senha: 'x' });
    (fx.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(new Event('submit'));
    expect(dispatch).toHaveBeenCalled();
  });
});
