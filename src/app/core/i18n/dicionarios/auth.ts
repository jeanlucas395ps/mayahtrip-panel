import type { Locale } from '../locale.model';

/** Tela de entrada do administrador (`PANEL.md` §2, acesso). */
export const DICIONARIO_AUTH: Record<Locale, Record<string, string>> = {
  'pt-BR': {
    'auth.heroSlogan1': 'Planeje menos.',
    'auth.heroSlogan2': 'Viaje mais.',
    'auth.heroTexto': 'O centro de operação por trás de cada roteiro, gasto e descoberta da comunidade MayahTrip.',
    'auth.titulo': 'Entrar',
    'auth.subtitulo': 'Operar a plataforma: contas, viagens, cobrança e comunidade.',
    'auth.campoEmail': 'E-mail',
    'auth.campoSenha': 'Senha',
    'auth.botaoEntrar': 'Entrar',
    'auth.entrando': 'Entrando…',
    'auth.erroEntrada': 'Não foi possível entrar. Confira o e-mail e a senha.',
    'auth.semConta': 'Conta de administrador, separada da conta do app.',
  },
  en: {
    'auth.heroSlogan1': 'Plan less.',
    'auth.heroSlogan2': 'Travel more.',
    'auth.heroTexto': "The operations center behind every itinerary, expense and discovery in MayahTrip's community.",
    'auth.titulo': 'Sign in',
    'auth.subtitulo': 'Operate the platform: accounts, trips, billing and community.',
    'auth.campoEmail': 'Email',
    'auth.campoSenha': 'Password',
    'auth.botaoEntrar': 'Sign in',
    'auth.entrando': 'Signing in…',
    'auth.erroEntrada': 'Could not sign in. Check your email and password.',
    'auth.semConta': 'Administrator account, separate from the app account.',
  },
  es: {
    'auth.heroSlogan1': 'Planea menos.',
    'auth.heroSlogan2': 'Viaja más.',
    'auth.heroTexto': 'El centro de operaciones detrás de cada itinerario, gasto y descubrimiento de la comunidad MayahTrip.',
    'auth.titulo': 'Entrar',
    'auth.subtitulo': 'Operar la plataforma: cuentas, viajes, cobros y comunidad.',
    'auth.campoEmail': 'Correo',
    'auth.campoSenha': 'Contraseña',
    'auth.botaoEntrar': 'Entrar',
    'auth.entrando': 'Entrando…',
    'auth.erroEntrada': 'No fue posible entrar. Revisa el correo y la contraseña.',
    'auth.semConta': 'Cuenta de administrador, separada de la cuenta de la app.',
  },
};
