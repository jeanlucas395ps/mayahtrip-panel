import indexHtml from '../../../index.html' with { loader: 'text' };

// KAN-106: o admin-painel é área interna e não pode ser indexado.
describe('KAN-106: admin-painel fora dos buscadores', () => {
  it('index.html tem meta robots noindex,nofollow e description', () => {
    expect(indexHtml).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(indexHtml).toMatch(/<meta name="description" content="[^"]*MayahTrip[^"]*" \/>/);
  });
});
