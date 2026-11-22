import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface Pagamento {
  id: string;
  amount: string;
  currency: string;
  status: string;
  providerPaymentId: string;
  paidAt: string | null;
  createdAt: string;
  email: string;
  code: string;
}

export interface FiltrosPagamentos {
  status?: string;
  email?: string;
  from?: string;
  to?: string;
}

/** `PANEL/10-pagamentos.md` — `/v1/admin/payments`. */
@Injectable({ providedIn: 'root' })
export class PagamentosApiService {
  private readonly http = inject(HttpClient);

  listar(filtros: FiltrosPagamentos) {
    const params: Record<string, string> = {};
    if (filtros.status) params['status'] = filtros.status;
    if (filtros.email) params['email'] = filtros.email;
    if (filtros.from) params['from'] = filtros.from;
    if (filtros.to) params['to'] = filtros.to;
    return this.http.get<Pagamento[]>(`${API_ADMIN}/payments`, { params });
  }
}
