import { TestBed } from '@angular/core/testing';
import { comDialogo, descreverCenario } from '../../../testing/harness';
import { AgenteFormDialog } from './agente-form-dialog';
import type { Agente } from './maya-api.service';
import { MayaPage } from './maya-page/maya-page';
import { SandboxDialog } from './sandbox-dialog';

const agente: Agente = {
  id: 'a1', provider: 'openai', modelName: 'gpt', name: 'Maya', family: 'GPT-5', conversationType: 'chat', maxTokens: 100, temperature: 0.5, prompts: 'p', sortOrder: 1, isActive: true,
};
const { id: _id, isActive: _ativo, ...corpo } = agente;

descreverCenario('MayaPage', {
  tipo: MayaPage,
  dados: { '/maya/models': [agente, { ...agente, id: 'a2', isActive: false }] },
  resultadoModal: corpo,
  acoes: [
    (c) => c.abrirFormulario(null),
    (c) => c.abrirFormulario(agente),
    (c) => c.criarPadroes(),
    (c) => c.alternarAtivo(agente),
    (c) => c.excluir(agente),
    (c) => c.abrirSandbox(agente),
  ],
});

describe('AgenteFormDialog', () => {
  it('cria com valores padrão: exige campos e devolve o corpo', () => {
    const { close } = comDialogo({ agente: null });
    const c = TestBed.createComponent(AgenteFormDialog).componentInstance as any;
    c.confirmar();
    expect(close).not.toHaveBeenCalled();
    c.formulario.patchValue(corpo);
    c.confirmar();
    expect(close).toHaveBeenCalledWith(corpo);
    c.cancelar();
    expect(close).toHaveBeenLastCalledWith(undefined);
  });

  it('edita um agente existente', () => {
    const { close } = comDialogo({ agente });
    const c = TestBed.createComponent(AgenteFormDialog).componentInstance as any;
    expect(c.editando).toBe(true);
    c.confirmar();
    expect(close).toHaveBeenCalledWith(corpo);
  });
});

describe('SandboxDialog', () => {
  it('pergunta ao agente e mostra a resposta', () => {
    const { http, close } = comDialogo({ agente });
    const fx = TestBed.createComponent(SandboxDialog);
    fx.detectChanges();
    const c = fx.componentInstance as any;
    c.perguntar();
    http.expectNone(() => true);
    c.formulario.setValue({ question: 'oi?' });
    c.perguntar();
    http.expectOne((r) => r.url.endsWith('/maya/models/a1/sandbox')).flush({ answer: 'olá' });
    expect(c.resposta()).toBe('olá');
    expect(c.enviando()).toBe(false);
    c.fechar();
    expect(close).toHaveBeenCalled();
  });

  it('mostra o erro devolvido pela API', () => {
    const { http } = comDialogo({ agente });
    const c = TestBed.createComponent(SandboxDialog).componentInstance as any;
    c.formulario.setValue({ question: 'oi?' });
    c.perguntar();
    http.expectOne((r) => r.url.endsWith('/sandbox')).flush({ message: 'falhou' }, { status: 500, statusText: 'x' });
    expect(c.erro()).toBe('falhou');
  });
});
