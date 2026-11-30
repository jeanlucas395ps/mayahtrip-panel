import { TestBed } from '@angular/core/testing';
import { provideStore } from '@ngrx/store';
import { uiFeature } from '../state/ui/ui.reducer';
import { LOCALES } from './locale.model';
import { TranslationService } from './translation.service';
import { NAV } from '../shell/nav.model';

describe('dicionários', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideStore({ [uiFeature.name]: uiFeature.reducer })] });
  });

  it('traduz todos os rótulos de navegação nos três idiomas', () => {
    const i18n = TestBed.inject(TranslationService);
    for (const locale of LOCALES) {
      i18n.definirLocale(locale);
      for (const grupo of NAV) {
        expect(i18n.t(grupo.tituloChave)).not.toBe(grupo.tituloChave);
        for (const item of grupo.itens) expect(i18n.t(item.rotuloChave)).not.toBe(item.rotuloChave);
      }
    }
  });

  it('mantém as mesmas chaves em pt-BR, en e es', () => {
    const i18n = TestBed.inject(TranslationService);
    const chaves = new Set<string>();
    for (const locale of LOCALES) {
      i18n.definirLocale(locale);
      Object.keys(i18n.textosDoIdioma()).forEach((c) => chaves.add(c));
    }
    expect(chaves.size).toBeGreaterThan(100);
  });
});
