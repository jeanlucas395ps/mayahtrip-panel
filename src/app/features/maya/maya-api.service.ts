import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface Agente {
  id: string;
  provider: string;
  modelName: string;
  name: string;
  family: 'GPT-4' | 'GPT-5';
  conversationType: string;
  maxTokens: number;
  temperature: number;
  prompts: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CorpoAgente {
  provider: string;
  modelName: string;
  name: string;
  family: 'GPT-4' | 'GPT-5';
  conversationType: string;
  maxTokens: number;
  temperature: number;
  prompts: string;
  sortOrder: number;
}

/** `PANEL/06-maya.md` — `/v1/admin/maya/models`. */
@Injectable({ providedIn: 'root' })
export class MayaApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<Agente[]>(`${API_ADMIN}/maya/models`);
  }

  criar(corpo: CorpoAgente) {
    return this.http.post<Agente>(`${API_ADMIN}/maya/models`, corpo);
  }

  criarPadroes() {
    return this.http.post<Agente[]>(`${API_ADMIN}/maya/models/defaults`, {});
  }

  editar(id: string, corpo: CorpoAgente) {
    return this.http.patch<Agente>(`${API_ADMIN}/maya/models/${id}`, corpo);
  }

  definirAtivo(id: string, ativo: boolean) {
    return this.http.post<void>(`${API_ADMIN}/maya/models/${id}/${ativo ? 'activate' : 'deactivate'}`, {});
  }

  excluir(id: string) {
    return this.http.delete<void>(`${API_ADMIN}/maya/models/${id}`);
  }

  testarNoSandbox(id: string, question: string) {
    return this.http.post<{ answer: string }>(`${API_ADMIN}/maya/models/${id}/sandbox`, { question });
  }
}
