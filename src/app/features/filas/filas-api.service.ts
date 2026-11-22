import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export type NomeFila = 'itinerary' | 'notification' | 'ingestion';

export interface JobDaFila {
  id: string;
  status: string;
  createdAt: string;
}

export interface EstadoFila {
  pending: number;
  processing: number;
  failed: number;
  jobs: JobDaFila[];
}

export interface EstadoFilas {
  workers: Record<NomeFila, string>;
  itinerary: EstadoFila;
  notification: EstadoFila;
  ingestion: EstadoFila;
}

/** `PANEL/16-filas.md` — `/v1/admin/platform/queues`. */
@Injectable({ providedIn: 'root' })
export class FilasApiService {
  private readonly http = inject(HttpClient);

  buscar() {
    return this.http.get<EstadoFilas>(`${API_ADMIN}/platform/queues`);
  }

  limpar(fila: NomeFila, scope: 'pending' | 'processing') {
    return this.http.post<{ cleared: number }>(`${API_ADMIN}/platform/queues/${fila}/clear`, { scope });
  }

  reenviarFalhos(fila: NomeFila) {
    return this.http.post<{ updated: number; kept: boolean }>(`${API_ADMIN}/platform/queues/${fila}/requeue-failed`, {});
  }

  esvaziarFalhos(fila: NomeFila) {
    return this.http.post<{ deleted: number }>(`${API_ADMIN}/platform/queues/${fila}/empty-failed`, {});
  }

  reenviarJob(fila: NomeFila, id: string) {
    return this.http.post<void>(`${API_ADMIN}/platform/queues/${fila}/jobs/${id}/requeue`, {});
  }

  excluirJob(fila: NomeFila, id: string) {
    return this.http.post<void>(`${API_ADMIN}/platform/queues/${fila}/jobs/${id}/delete`, {});
  }

  falharJobDeItinerario(id: string) {
    return this.http.post<{ id: string; tripId: string }>(`${API_ADMIN}/platform/queues/itinerary/jobs/${id}/fail`, {});
  }
}
