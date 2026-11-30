import { descreverCenario } from '../../../testing/harness';
import type { UsuarioDoApp } from './usuarios-api.service';
import { UsuariosPage } from './usuarios-page/usuarios-page';

const usuario: UsuarioDoApp = {
  id: 'u1', name: 'Maria', username: 'maria', email: 'm@x.com', countryId: null, countryName: null, locale: 'pt-BR', currency: 'BRL',
  planCode: 'free', emailVerified: true, createdAt: '2026-01-02T00:00:00Z', status: 'active', deleted: false, entrada: 'google',
};

descreverCenario('UsuariosPage', {
  tipo: UsuariosPage,
  dados: { '/users/': usuario, '/users': [usuario, { ...usuario, id: 'u2', status: 'pending' }, { ...usuario, id: 'u3', status: 'inactive', countryName: 'Brasil' }] },
  acoes: [
    (c) => c.abrirFicha(usuario),
    (c) => c.alternarAtivo(usuario),
    (c) => c.excluir(usuario),
    (c) => c.restaurar({ ...usuario, deleted: true }),
    (c) => {
      expect(c.tomDoStatus('pending')).toBe('aviso');
      expect(c.tomDoStatus('inactive')).toBe('neutro');
      expect(c.rotuloDoStatus('active')).toBeTruthy();
      c.fecharFicha();
      c.carregar();
    },
    (c) => c.abrirFicha({ ...usuario, id: 'u3' }),
  ],
});
