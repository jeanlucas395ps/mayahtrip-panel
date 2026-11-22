import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface PromoGravada {
  id: string;
  email: string;
  userName: string;
  startsAt: string;
  endsAt: string;
  revokedAt: string | null;
}

/** `PANEL/05-pro-promocional.md` — `/v1/admin/promo`. */
@Injectable({ providedIn: 'root' })
export class ProPromocionalApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<PromoGravada[]>(`${API_ADMIN}/promo`);
  }

  conceder(userId: string) {
    return this.http.post<{ id: string }>(`${API_ADMIN}/promo`, { userId });
  }

  revogar(id: string) {
    return this.http.post<void>(`${API_ADMIN}/promo/${id}/revoke`, {});
  }
}
