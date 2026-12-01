import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface AmostraCache {
  key: string;
  ttlSeconds: number | null;
}

export interface GrupoCache {
  id: string;
  prefix: string;
  label: string;
  keyCount: number;
  sample: AmostraCache[];
}

export interface EstadoCaches {
  groups: GrupoCache[];
}

@Injectable({ providedIn: 'root' })
export class CacheApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<EstadoCaches>(`${API_ADMIN}/platform/cache`);
  }

  limparGrupo(grupo: string) {
    return this.http.post<{ deleted: number }>(`${API_ADMIN}/platform/cache/${encodeURIComponent(grupo)}/clear`, {});
  }

  apagarChave(key: string) {
    return this.http.delete<{ deleted: number }>(`${API_ADMIN}/platform/cache/keys`, { params: { key } });
  }
}
