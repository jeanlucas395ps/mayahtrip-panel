import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface AssinaturaElegivel {
  id: string;
  userName: string;
  code: string;
  paidAt: string;
}

export interface JanelasEstorno {
  trialDays: number;
  duplicateDays: number;
}

/** `PANEL/12-estorno.md` e `PANEL/13-janelas-estorno.md` — `/v1/admin/refunds*`. */
@Injectable({ providedIn: 'root' })
export class EstornoApiService {
  private readonly http = inject(HttpClient);

  listarElegiveis() {
    return this.http.get<AssinaturaElegivel[]>(`${API_ADMIN}/refunds/eligible`);
  }

  estornar(subscriptionId: string, reason: 'trial' | 'duplicate_charge') {
    return this.http.post<{ id: string }>(`${API_ADMIN}/refunds`, { subscriptionId, reason });
  }

  buscarJanelas() {
    return this.http.get<JanelasEstorno>(`${API_ADMIN}/refund-windows`);
  }

  salvarJanelas(corpo: JanelasEstorno) {
    return this.http.patch<JanelasEstorno>(`${API_ADMIN}/refund-windows`, corpo);
  }
}
