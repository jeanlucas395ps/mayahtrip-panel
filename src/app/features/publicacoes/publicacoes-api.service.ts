import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface ComentarioDaPublicacao {
  id: string;
  content: string;
  authorName: string;
  likeCount: number;
  removed: boolean;
}

export interface Publicacao {
  id: string;
  status: string;
  origin: string;
  content: string | null;
  authorName: string;
  placeName: string | null;
  rating: number | null;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  comments: ComentarioDaPublicacao[];
}

export interface FiltroPublicacao {
  q?: string;
  from?: string;
  to?: string;
  status?: string;
}

/** `PANEL/20-publicacoes.md` — `/v1/admin/publications`, `/v1/admin/comments`. */
@Injectable({ providedIn: 'root' })
export class PublicacoesApiService {
  private readonly http = inject(HttpClient);

  listar(filtro: FiltroPublicacao) {
    const params: Record<string, string> = {};
    for (const [chave, valor] of Object.entries(filtro)) {
      if (valor) params[chave] = valor;
    }
    return this.http.get<Publicacao[]>(`${API_ADMIN}/publications`, { params });
  }

  alterarPublicacao(id: string, remover: boolean) {
    return this.http.post<void>(`${API_ADMIN}/publications/${id}/${remover ? 'remove' : 'restore'}`, {});
  }

  alterarComentario(id: string, remover: boolean) {
    return this.http.post<void>(`${API_ADMIN}/comments/${id}/${remover ? 'remove' : 'restore'}`, {});
  }
}
