import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface FinanceiroPorMoeda {
  currency: string;
  paid: number;
  pending: number;
  refunded: number;
  net: number;
}

export interface FinanceiroPorAssinatura {
  status: 'trialing' | 'active' | 'past_due' | 'cancelled' | 'expired';
  total: number;
}

export interface FinanceiroPorMes {
  currency: string;
  month: number;
  total: number;
  projected?: boolean;
}

export interface FinanceiroPainel {
  currencies: FinanceiroPorMoeda[];
  subscriptions: FinanceiroPorAssinatura[];
  months: FinanceiroPorMes[];
}

/** `PANEL/07-dashboard-financeiro.md` — `/v1/admin/platform/finance`. */
@Injectable({ providedIn: 'root' })
export class FinanceiroApiService {
  private readonly http = inject(HttpClient);

  buscar(ano: number) {
    return this.http.get<FinanceiroPainel>(`${API_ADMIN}/platform/finance`, { params: { year: String(ano) } });
  }
}
