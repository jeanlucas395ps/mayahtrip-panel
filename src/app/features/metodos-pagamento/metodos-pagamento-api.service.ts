import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export type MetodoPagamento = 'credit_card' | 'boleto' | 'pix';

export interface MetodoPagamentoStatus {
  method: MetodoPagamento;
  isEnabled: boolean;
}

/** `PANEL/14-metodos-pagamento.md` — `/v1/admin/payment-methods`. */
@Injectable({ providedIn: 'root' })
export class MetodosPagamentoApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<MetodoPagamentoStatus[]>(`${API_ADMIN}/payment-methods`);
  }

  definir(method: MetodoPagamento, isEnabled: boolean) {
    return this.http.patch<MetodoPagamentoStatus[]>(`${API_ADMIN}/payment-methods`, { method, isEnabled });
  }
}
