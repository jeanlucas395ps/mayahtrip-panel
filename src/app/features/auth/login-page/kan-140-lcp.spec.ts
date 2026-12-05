import foto480 from '../../../../../public/photos/rio_cristo_redentor-480.webp' with { loader: 'binary' };
import foto834 from '../../../../../public/photos/rio_cristo_redentor-834.webp' with { loader: 'binary' };
import indexHtml from '../../../../index.html' with { loader: 'text' };
import fontesCss from '../../../core/styles/fonts.css' with { loader: 'text' };
import angularJson from '../../../../../angular.json';
import { TestBed } from '@angular/core/testing';
import { configurar } from '../../../../testing/harness';
import { LoginPage } from './login-page';

// KAN-140: a foto de capa é o LCP do login; tem de ser leve, responsiva e
// priorizada, e as fontes não podem bloquear a pintura vindo de outro domínio.
const LIMITE_FOTO = 61_440;

function fotoDoHeroi(): HTMLImageElement {
  configurar();
  const fx = TestBed.createComponent(LoginPage);
  fx.detectChanges();
  return (fx.nativeElement as HTMLElement).querySelector('img.heroi__foto') as HTMLImageElement;
}

describe('KAN-140: LCP do login do admin-painel', () => {
  it('a foto de capa é WebP responsiva, com dimensões e prioridade alta', () => {
    const img = fotoDoHeroi();
    expect(img.getAttribute('src')).toMatch(/\/photos\/rio_cristo_redentor-834\.webp$/);
    expect(img.getAttribute('srcset')).toContain('rio_cristo_redentor-480.webp 480w');
    expect(img.getAttribute('srcset')).toContain('rio_cristo_redentor-834.webp 834w');
    expect(img.getAttribute('sizes')).toBeTruthy();
    expect(img.getAttribute('width')).toBe('834');
    expect(img.getAttribute('height')).toBe('1133');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });

  it('cada variante da foto tem no máximo 60 KB', () => {
    for (const foto of [foto480, foto834]) {
      expect(foto.byteLength).toBeGreaterThan(0);
      expect(foto.byteLength).toBeLessThanOrEqual(LIMITE_FOTO);
    }
  });

  it('as fontes são servidas pelo próprio painel, com preload e sem Google Fonts', () => {
    const index = indexHtml;
    expect(index).not.toContain('fonts.googleapis.com');
    expect(index).not.toContain('fonts.gstatic.com');
    expect(index).toMatch(/<link rel="preload" href="\/fonts\/plus-jakarta-sans-latin\.woff2" as="font" type="font\/woff2" crossorigin\s*\/?>/);
    const fontes = fontesCss;
    expect(fontes).toContain("font-family: 'Plus Jakarta Sans'");
    expect(fontes).toContain("font-family: 'Instrument Serif'");
    expect(fontes).toContain('font-display: swap');
    const estilos: string[] = angularJson.projects.painel.architect.build.options.styles;
    expect(estilos).toContain('src/app/core/styles/fonts.css');
  });
});
