import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export type ProvedorLog = 'gpt' | 'google';

export interface LogChamada {
  id: string;
  origin: string;
  operation: string;
  method: string;
  url: string;
  httpStatus: number | null;
  durationMs: number;
  requestPayload: unknown;
  responsePayload: unknown;
  errorMessage: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class LogsChamadasApiService {
  private readonly http = inject(HttpClient);

  listar(provedor: ProvedorLog) {
    const caminho = provedor === 'gpt' ? 'gpt-logs' : 'google-logs';
    return this.http.get<LogChamada[]>(`${API_ADMIN}/${caminho}`);
  }
}
