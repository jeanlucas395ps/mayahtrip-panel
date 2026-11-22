import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface Cupom {
  id: string;
  code: string;
  freeDays: number;
  validUntil: string | null;
  isActive: boolean;
}

export interface CorpoCupom {
  code: string;
  freeDays: number;
  validUntil?: string;
  isActive: boolean;
}

/** `PANEL/09-cupons.md` — `/v1/admin/coupons`. */
@Injectable({ providedIn: 'root' })
export class CuponsApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<Cupom[]>(`${API_ADMIN}/coupons`);
  }

  criar(corpo: CorpoCupom) {
    return this.http.post<Cupom>(`${API_ADMIN}/coupons`, corpo);
  }

  editar(id: string, corpo: CorpoCupom) {
    return this.http.patch<Cupom>(`${API_ADMIN}/coupons/${id}`, corpo);
  }

  excluir(id: string) {
    return this.http.delete<void>(`${API_ADMIN}/coupons/${id}`);
  }
}
