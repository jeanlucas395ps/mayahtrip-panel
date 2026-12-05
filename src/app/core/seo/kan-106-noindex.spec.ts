import indexHtml from '../../../index.html' with { loader: 'text' };
import htaccess from '../../../../public/.htaccess' with { loader: 'text' };

// KAN-106: o admin-painel é área interna e não pode ser indexado.
describe('KAN-106: admin-painel fora dos buscadores', () => {
  it('index.html tem meta robots noindex,nofollow e description', () => {
    expect(indexHtml).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(indexHtml).toMatch(/<meta name="description" content="[^"]*MayahTrip[^"]*" \/>/);
  });
});

// KAN-106 (QA 10557): o X-Robots-Tag vai no build (.htaccess em public/), sem depender do vhost.
describe('KAN-106: X-Robots-Tag pelo build', () => {
  it('public/.htaccess define X-Robots-Tag noindex, nofollow, noarchive', () => {
    expect(htaccess).toContain('Header always set X-Robots-Tag "noindex, nofollow, noarchive"');
    expect(htaccess).toContain('<IfModule mod_headers.c>');
  });
});
