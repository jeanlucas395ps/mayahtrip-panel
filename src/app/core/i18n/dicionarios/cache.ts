import type { Locale } from '../locale.model';

/** Cache Redis — Places / Unsplash / catálogo. */
export const DICIONARIO_CACHE: Record<Locale, Record<string, string>> = {
  'pt-BR': {
    'cache.titulo': 'Cache Redis',
    'cache.subtitulo': 'Caches de Places, capas de cidade, Unsplash e busca do catálogo. Limpar = renovar na próxima requisição.',
    'cache.atualizar': 'Atualizar',
    'cache.chaves': 'chaves',
    'cache.limparRenovar': 'Limpar / renovar grupo',
    'cache.apagar': 'Apagar',
    'cache.vazio': 'Nenhuma chave neste grupo',
    'cache.limpo': 'Cache limpo. Será reconstruído sob demanda.',
    'cache.chaveApagada': 'Chave removida.',
    'cache.semTtl': 'sem TTL',
  },
  en: {
    'cache.titulo': 'Redis cache',
    'cache.subtitulo': 'Places, city covers, Unsplash and catalog search caches. Clear = rebuild on next request.',
    'cache.atualizar': 'Refresh',
    'cache.chaves': 'keys',
    'cache.limparRenovar': 'Clear / renew group',
    'cache.apagar': 'Delete',
    'cache.vazio': 'No keys in this group',
    'cache.limpo': 'Cache cleared. It will rebuild on demand.',
    'cache.chaveApagada': 'Key removed.',
    'cache.semTtl': 'no TTL',
  },
  es: {
    'cache.titulo': 'Caché Redis',
    'cache.subtitulo': 'Cachés de Places, portadas de ciudad, Unsplash y búsqueda del catálogo. Limpiar = renovar en la próxima solicitud.',
    'cache.atualizar': 'Actualizar',
    'cache.chaves': 'claves',
    'cache.limparRenovar': 'Limpiar / renovar grupo',
    'cache.apagar': 'Eliminar',
    'cache.vazio': 'Ninguna clave en este grupo',
    'cache.limpo': 'Caché limpia. Se reconstruirá bajo demanda.',
    'cache.chaveApagada': 'Clave eliminada.',
    'cache.semTtl': 'sin TTL',
  },
};
