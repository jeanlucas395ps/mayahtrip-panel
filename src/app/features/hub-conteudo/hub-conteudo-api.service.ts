import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface FonteIngestao {
  id: string;
  name: string;
  provider: string | null;
  sourceType: string;
  isActive: boolean;
  licenseLabel: string;
  canStore: boolean;
  canRepublish: boolean;
  rateLimitPerMinute: number | null;
  termsUrl: string | null;
  notes: string | null;
}

export type StatusItemIngestao = 'discovered' | 'processing' | 'ai_validated' | 'pending_review' | 'failed' | 'removal_requested';

export interface ItemIngestao {
  id: string;
  title: string;
  status: StatusItemIngestao;
  originalUrl: string;
  placeId: string | null;
  sourceName: string;
  publicationId: string | null;
}

export interface TarefaEditorial {
  id: string;
  status: string;
  ingestionItemId: string;
  decision: string | null;
  publicationId: string | null;
}

/** `TECH.md` §6.2 — hub de conteúdo/ingestão, `/v1/admin/ingestion*` e `/v1/admin/content-reviews`. */
@Injectable({ providedIn: 'root' })
export class HubConteudoApiService {
  private readonly http = inject(HttpClient);

  listarFontes() {
    return this.http.get<FonteIngestao[]>(`${API_ADMIN}/ingestion/sources`);
  }

  definirFonteAtiva(id: string, isActive: boolean) {
    return this.http.post<void>(`${API_ADMIN}/ingestion/sources/${id}/active`, { isActive });
  }

  salvarPoliticaFonte(id: string, corpo: { rateLimitPerMinute?: number; termsUrl?: string; notes?: string }) {
    return this.http.patch<FonteIngestao>(`${API_ADMIN}/ingestion/sources/${id}/policy`, corpo);
  }

  listarItens() {
    return this.http.get<ItemIngestao[]>(`${API_ADMIN}/ingestion/items`);
  }

  definirStatusItem(id: string, corpo: { status: StatusItemIngestao; relevanceScore?: number; qualityScore?: number; duplicateScore?: number }) {
    return this.http.patch<void>(`${API_ADMIN}/ingestion/items/${id}/status`, corpo);
  }

  definirLugarDoItem(id: string, placeId: string) {
    return this.http.post<void>(`${API_ADMIN}/ingestion/items/${id}/place`, { placeId });
  }

  definirLicencaDoItem(id: string, corpo: { licenseName: string; licenseUrl?: string; attribution?: string }) {
    return this.http.post<void>(`${API_ADMIN}/ingestion/items/${id}/license`, corpo);
  }

  abrirRevisao(ingestionItemId: string) {
    return this.http.post<{ id: string }>(`${API_ADMIN}/content-reviews`, { ingestionItemId });
  }

  decidirRevisao(reviewId: string, decision: 'approved' | 'rejected' | 'edited' | 'escalated', reason?: string) {
    return this.http.post<void>(`${API_ADMIN}/content-reviews/${reviewId}/decisions`, { decision, reason });
  }
}
