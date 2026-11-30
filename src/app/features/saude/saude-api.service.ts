import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export type StatusServico = 'saudavel' | 'degradado' | 'fora';

export interface ServicoSaude {
  name: string;
  status: StatusServico;
  detail: string | null;
}

export interface FluxoSaude {
  id: string;
  name: string;
  status: StatusServico;
  detail: string | null;
}

export interface HostSaude {
  cpu: number | null;
  memory: number | null;
  disk: number | null;
  containerCpu: number | null;
  containerMemory: number | null;
}

export interface IntegracaoSaude {
  provider: string;
  failed: number;
  total: number;
}

export interface FalhaIntegracao {
  id: string;
  provider: string;
  operation: string;
  createdAt: string;
}

export interface Saude {
  services: ServicoSaude[];
  host: HostSaude;
  integration: IntegracaoSaude[];
  apiErrors: unknown[];
  integrationFailures: FalhaIntegracao[];
  /** Fluxos de produto (Places, Maya, Asaas, e-mail…). */
  flows?: FluxoSaude[];
  workers?: Record<string, string>;
}

/** `PANEL/18-saude.md` — `/v1/admin/platform/health`. */
@Injectable({ providedIn: 'root' })
export class SaudeApiService {
  private readonly http = inject(HttpClient);

  buscar() {
    return this.http.get<Saude>(`${API_ADMIN}/platform/health`);
  }
}
