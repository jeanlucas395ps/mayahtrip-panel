import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface FeaturePlano {
  key: string;
  value: string;
}

export interface Plano {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isFree: boolean;
  isActive: boolean;
  temPrecoAtivo: boolean;
  preco: { currency: string; billingPeriod: string; amount: number; durationDays: number | null; isActive: boolean } | null;
  features: FeaturePlano[];
}

export interface CorpoPlano {
  code: string;
  name: string;
  description?: string;
  isFree: boolean;
  currency?: string;
  billingPeriod?: 'free' | 'monthly' | 'yearly';
  amount?: number;
  durationDays?: number;
  features: FeaturePlano[];
}

/** `PANEL/08-planos.md` — `/v1/admin/plans`. */
@Injectable({ providedIn: 'root' })
export class PlanosApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<Plano[]>(`${API_ADMIN}/plans`);
  }

  criar(corpo: CorpoPlano) {
    return this.http.post<Plano>(`${API_ADMIN}/plans`, corpo);
  }

  editar(id: string, corpo: CorpoPlano) {
    return this.http.patch<Plano>(`${API_ADMIN}/plans/${id}`, corpo);
  }

  definirAtivo(id: string, ativo: boolean) {
    return this.http.post<{ mensagem: string }>(`${API_ADMIN}/plans/${id}/${ativo ? 'activate' : 'deactivate'}`, {});
  }
}
