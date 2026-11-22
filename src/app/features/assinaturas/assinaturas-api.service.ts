import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface Assinatura {
  id: string;
  email: string;
  userName: string;
  code: string;
  status: string;
  startedAt: string;
  endsAt: string;
  providerSubscriptionId: string | null;
  cancelAtPeriodEnd: boolean;
  refunded: boolean;
  coupon: boolean;
  promo: boolean;
}

export interface FiltrosAssinaturas {
  email?: string;
  status?: string;
  plan?: string;
  cancelled?: 'true' | 'false';
  refunded?: 'true' | 'false';
  provider?: 'true' | 'false';
}

/** `PANEL/11-assinaturas.md` — `/v1/admin/subscriptions`. */
@Injectable({ providedIn: 'root' })
export class AssinaturasApiService {
  private readonly http = inject(HttpClient);

  listar(filtros: FiltrosAssinaturas) {
    const params: Record<string, string> = {};
    for (const [chave, valor] of Object.entries(filtros)) {
      if (valor) params[chave] = valor;
    }
    return this.http.get<Assinatura[]>(`${API_ADMIN}/subscriptions`, { params });
  }
}
