import { descreverCenario } from '../../../testing/harness';
import { PublicacoesPage } from './publicacoes-page/publicacoes-page';

const base = {
  id: 'p1', status: 'visible', origin: 'user', content: 'texto', authorName: 'Ana', placeName: 'Cristo', rating: 5, likeCount: 1, commentCount: 1, createdAt: '2026-01-01T00:00:00Z',
  comments: [{ id: 'c1', content: 'bom', authorName: 'Bia', likeCount: 0, removed: false }, { id: 'c2', content: 'ruim', authorName: 'Caio', likeCount: 0, removed: true }],
};

descreverCenario('PublicacoesPage', {
  tipo: PublicacoesPage,
  dados: { '/publications': [base, { ...base, id: 'p2', status: 'removed', content: null, placeName: null, rating: null, comments: [] }] },
  acoes: [
    (c) => {
      expect(c.removida('removed')).toBe(true);
      expect(c.tomDoStatus('removed')).toBe('erro');
      expect(c.tomDoStatus('visible')).toBe('sucesso');
      expect(c.rotuloDoStatus('removed')).toBeTruthy();
      expect(c.rotuloDoStatus('visible')).toBeTruthy();
      c.alternarExpandida('p1');
      expect(c.expandidas().has('p1')).toBe(true);
      c.alternarExpandida('p1');
      expect(c.expandidas().has('p1')).toBe(false);
      c.alternarExpandida('p1');
      c.carregar();
    },
    (c) => c.alterarPublicacao(base),
    (c) => c.alterarPublicacao({ ...base, status: 'removed' }),
    (c) => c.alterarComentario(base.comments[0]),
    (c) => c.alterarComentario(base.comments[1]),
  ],
});
