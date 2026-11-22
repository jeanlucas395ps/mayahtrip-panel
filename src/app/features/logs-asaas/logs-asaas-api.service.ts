import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface LogIntegracao {
  id: string;
  provider: string;
  operation: string;
  status: string;
  responseCode: number | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface EventoAsaas {
  id: string;
  eventType: string;
  providerEventId: string;
  createdAt: string;
  payload: Record<string, unknown>;
}

/** `PANEL/15-logs-asaas.md` — `/v1/admin/integration-logs` e `/v1/admin/asaas-events`. */
@Injectable({ providedIn: 'root' })
export class LogsAsaasApiService {
  private readonly http = inject(HttpClient);

  listarLogs() {
    return this.http.get<LogIntegracao[]>(`${API_ADMIN}/integration-logs`);
  }

  listarEventos() {
    return this.http.get<EventoAsaas[]>(`${API_ADMIN}/asaas-events`);
  }
}
