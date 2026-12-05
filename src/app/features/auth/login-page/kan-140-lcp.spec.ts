import foto480 from '../../../../../public/photos/rio_cristo_redentor-480.webp' with { loader: 'binary' };
import foto834 from '../../../../../public/photos/rio_cristo_redentor-834.webp' with { loader: 'binary' };
import indexHtml from '../../../../index.html' with { loader: 'text' };
import fontesCss from '../../../core/styles/fonts.css' with { loader: 'text' };
import angularJson from '../../../../../angular.json';
import { TestBed } from '@angular/core/testing';
import { configurar } from '../../../../testing/harness';
import { routes } from '../../../app.routes';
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

  // KAN-140 (retrabalho, QA 10554): o login é uma SPA; a <img> só existe depois de
  // main.js + chunks lazy. Sem preload o pedido da foto começa tarde (LCP ~4,5 s).
  describe('descoberta antecipada da foto de capa (LCP)', () => {
    function preloadDaFoto(): string {
      const link = indexHtml.match(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/);
      expect(link, 'index.html precisa de <link rel="preload" as="image"> da foto').not.toBeNull();
      return link![0];
    }

    it('o index.html faz preload da foto com fetchpriority=high, antes do JS', () => {
      const link = preloadDaFoto();
      expect(link).toContain('fetchpriority="high"');
      expect(link).toContain('type="image/webp"');
      expect(indexHtml.indexOf(link)).toBeLessThan(indexHtml.indexOf('config.js'));
    });

    it('o preload usa exatamente o mesmo src/srcset/sizes da <img> (senão o navegador baixa duas vezes)', () => {
      const link = preloadDaFoto();
      const img = fotoDoHeroi();
      expect(link).toContain(`href="${img.getAttribute('src')}"`);
      expect(link).toContain(`imagesrcset="${img.getAttribute('srcset')}"`);
      expect(link).toContain(`imagesizes="${img.getAttribute('sizes')}"`);
    });
  });

  // Cadeia de JS: main.js → chunk lazy do login → 4 chunks de dependências. Cada
  // degrau custa um RTT antes de a <img> poder pintar (render delay ~2,3 s no
  // Lighthouse mobile). A rota de entrada do login vai no main.js (sem lazy).
  describe('rota de entrada do login sem cadeia de chunks', () => {
    it('a rota entrar usa component (no main.js), não loadComponent', () => {
      const entrar = routes.find((r) => r.path === 'entrar');
      expect(entrar).toBeDefined();
      expect(entrar!.component).toBe(LoginPage);
      expect(entrar!.loadComponent).toBeUndefined();
    });

    it('o resto do painel continua em lazy (o shell só carrega depois de autenticar)', () => {
      const shell = routes.find((r) => r.path === '');
      expect(shell!.loadComponent).toBeDefined();
    });
  });

  // Orçamento do bundle inicial: com o login no main.js, o main cresce (~497 kB
  // raw). O budget do build avisa/barra regressões do caminho crítico do LCP.
  describe('orçamento do bundle inicial', () => {
    it('angular.json define budget "initial" com aviso e erro', () => {
      const opcoes = angularJson.projects.painel.architect.build.options as unknown as {
        budgets?: { type: string; maximumWarning?: string; maximumError?: string }[];
      };
      const initial = opcoes.budgets?.find((b) => b.type === 'initial');
      expect(initial, 'budget initial ausente').toBeDefined();
      expect(initial!.maximumWarning).toBe('560kB');
      expect(initial!.maximumError).toBe('700kB');
    });
  });
});
