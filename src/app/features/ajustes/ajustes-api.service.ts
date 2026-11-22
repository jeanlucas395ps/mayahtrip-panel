import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface AjustePlataforma {
  key: string;
  value: number;
  description: string;
  min: number;
  max: number;
}

export interface FlagPlataforma {
  id: string;
  flagKey: string;
  description: string | null;
  isEnabled: boolean;
}

/** `PANEL/18-saude.md` (ajustes) — `/v1/admin/platform/settings` e `/v1/admin/platform/flags`. */
@Injectable({ providedIn: 'root' })
export class AjustesApiService {
  private readonly http = inject(HttpClient);

  listarAjustes() {
    return this.http.get<AjustePlataforma[]>(`${API_ADMIN}/platform/settings`);
  }

  salvarAjuste(key: string, value: number) {
    return this.http.patch<AjustePlataforma>(`${API_ADMIN}/platform/settings`, { key, value });
  }

  listarFlags() {
    return this.http.get<FlagPlataforma[]>(`${API_ADMIN}/platform/flags`);
  }

  criarFlag(flagKey: string, description?: string) {
    return this.http.post<FlagPlataforma>(`${API_ADMIN}/platform/flags`, { flagKey, description });
  }

  alternarFlag(id: string) {
    return this.http.post<FlagPlataforma>(`${API_ADMIN}/platform/flags/${id}/toggle`, {});
  }
}
