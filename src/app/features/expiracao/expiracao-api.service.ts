import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface ExecucaoExpiracao {
  id: string;
  jobName: string;
  status: string;
  startedAt: string;
  finishedAt: string | null;
  result: unknown;
}

/** `PANEL/17-expiracao-assinaturas.md` — `/v1/admin/platform/subscription-expiry`. */
@Injectable({ providedIn: 'root' })
export class ExpiracaoApiService {
  private readonly http = inject(HttpClient);

  listarExecucoes() {
    return this.http.get<ExecucaoExpiracao[]>(`${API_ADMIN}/platform/subscription-expiry`);
  }

  executarAgora() {
    return this.http.post<{ expired: number; runId: string }>(`${API_ADMIN}/platform/subscription-expiry`, {});
  }
}
