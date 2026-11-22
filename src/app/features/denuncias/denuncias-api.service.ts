import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export type StatusDenuncia = 'pending' | 'reviewing' | 'resolved' | 'dismissed';
export type AlvoDenuncia = 'post' | 'comment' | 'review' | 'profile';

export interface Denuncia {
  id: string;
  status: StatusDenuncia;
  category: string;
  description: string | null;
  reporterId: string;
  reporterName: string;
  target: AlvoDenuncia;
  targetId: string;
  createdAt: string;
}

export interface JulgarDenunciaCorpo {
  decision: 'resolved' | 'dismissed';
  removeContent: boolean;
  deactivateAccount: boolean;
  reason?: string;
}

/** `PANEL/19-denuncias.md` — `/v1/admin/reports`. */
@Injectable({ providedIn: 'root' })
export class DenunciasApiService {
  private readonly http = inject(HttpClient);

  listar(status?: StatusDenuncia) {
    const params: Record<string, string> = {};
    if (status) params['status'] = status;
    return this.http.get<Denuncia[]>(`${API_ADMIN}/reports`, { params });
  }

  assumir(id: string) {
    return this.http.post<void>(`${API_ADMIN}/reports/${id}/claim`, {});
  }

  julgar(id: string, corpo: JulgarDenunciaCorpo) {
    return this.http.post<{ actionId: string }>(`${API_ADMIN}/reports/${id}/resolve`, corpo);
  }
}
