import { Injectable, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectLocale } from '../state/ui/ui.reducer';
import { UiActions } from '../state/ui/ui.actions';
import { DICIONARIO_ADMINISTRADORES } from './dicionarios/administradores';
import { DICIONARIO_AUTH } from './dicionarios/auth';
import { DICIONARIO_COMUM } from './dicionarios/comum';
import { DICIONARIO_DASHBOARD } from './dicionarios/dashboard';
import { DICIONARIO_GEOGRAFIA } from './dicionarios/geografia';
import { DICIONARIO_LUGARES } from './dicionarios/lugares';
import { DICIONARIO_AJUSTES } from './dicionarios/ajustes';
import { DICIONARIO_ASSINATURAS } from './dicionarios/assinaturas';
import { DICIONARIO_CUPONS } from './dicionarios/cupons';
import { DICIONARIO_DENUNCIAS } from './dicionarios/denuncias';
import { DICIONARIO_ESTORNO } from './dicionarios/estorno';
import { DICIONARIO_EXPIRACAO } from './dicionarios/expiracao';
import { DICIONARIO_CACHE } from './dicionarios/cache';
import { DICIONARIO_FILAS } from './dicionarios/filas';
import { DICIONARIO_FINANCEIRO } from './dicionarios/financeiro';
import { DICIONARIO_HUB_CONTEUDO } from './dicionarios/hub-conteudo';
import { DICIONARIO_LOGS_ASAAS } from './dicionarios/logs-asaas';
import { DICIONARIO_LOGS_CHAMADAS } from './dicionarios/logs-chamadas';
import { DICIONARIO_LUGARES_RELEVANTES } from './dicionarios/lugares-relevantes';
import { DICIONARIO_MALA } from './dicionarios/mala';
import { DICIONARIO_MAYA } from './dicionarios/maya';
import { DICIONARIO_METODOS_PAGAMENTO } from './dicionarios/metodos-pagamento';
import { DICIONARIO_PAGAMENTOS } from './dicionarios/pagamentos';
import { DICIONARIO_PLANOS } from './dicionarios/planos';
import { DICIONARIO_PRO_PROMOCIONAL } from './dicionarios/pro-promocional';
import { DICIONARIO_PUBLICACOES } from './dicionarios/publicacoes';
import { DICIONARIO_SAUDE } from './dicionarios/saude';
import { DICIONARIO_SHELL } from './dicionarios/shell';
import { DICIONARIO_VIAGENS } from './dicionarios/viagens';
import { DICIONARIO_USUARIOS } from './dicionarios/usuarios';
import { LOCALES, type Locale } from './locale.model';

type Dicionario = Record<Locale, Record<string, string>>;

const DICIONARIOS: Dicionario[] = [
  DICIONARIO_COMUM,
  DICIONARIO_SHELL,
  DICIONARIO_AUTH,
  DICIONARIO_DASHBOARD,
  DICIONARIO_ADMINISTRADORES,
  DICIONARIO_USUARIOS,
  DICIONARIO_GEOGRAFIA,
  DICIONARIO_LUGARES,
  DICIONARIO_LUGARES_RELEVANTES,
  DICIONARIO_VIAGENS,
  DICIONARIO_DENUNCIAS,
  DICIONARIO_PUBLICACOES,
  DICIONARIO_FINANCEIRO,
  DICIONARIO_PLANOS,
  DICIONARIO_CUPONS,
  DICIONARIO_PRO_PROMOCIONAL,
  DICIONARIO_PAGAMENTOS,
  DICIONARIO_ASSINATURAS,
  DICIONARIO_ESTORNO,
  DICIONARIO_METODOS_PAGAMENTO,
  DICIONARIO_LOGS_ASAAS,
  DICIONARIO_LOGS_CHAMADAS,
  DICIONARIO_EXPIRACAO,
  DICIONARIO_MAYA,
  DICIONARIO_MALA,
  DICIONARIO_HUB_CONTEUDO,
  DICIONARIO_FILAS,
  DICIONARIO_CACHE,
  DICIONARIO_SAUDE,
  DICIONARIO_AJUSTES,
];

function mesclar(dicionarios: Dicionario[]): Record<Locale, Record<string, string>> {
  const resultado = Object.fromEntries(LOCALES.map((locale) => [locale, {}])) as Record<Locale, Record<string, string>>;
  for (const dicionario of dicionarios) {
    for (const locale of LOCALES) Object.assign(resultado[locale], dicionario[locale]);
  }
  return resultado;
}

const TEXTOS = mesclar(DICIONARIOS);

/**
 * Tradução do painel novo (3 idiomas — `ARCHITECTURE.md` §3). Cada feature
 * ganha seu próprio arquivo em `dicionarios/` em vez de um dicionário único
 * gigante; este serviço só junta tudo e resolve pelo idioma ativo no store.
 */
@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly store = inject(Store);

  readonly locale = this.store.selectSignal(selectLocale);
  readonly textosDoIdioma = computed(() => TEXTOS[this.locale()]);

  /** Resolve `chave` no idioma ativo; cai para pt-BR e, por fim, para a própria chave. */
  t(chave: string): string {
    return this.textosDoIdioma()[chave] ?? TEXTOS['pt-BR'][chave] ?? chave;
  }

  definirLocale(locale: Locale): void {
    this.store.dispatch(UiActions.idiomaDefinido({ locale }));
  }
}
