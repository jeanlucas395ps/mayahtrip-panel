import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface ItemDaMala {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isDefault: boolean;
}

export interface CategoriaDaMala {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  items: ItemDaMala[];
}

export interface CorpoCategoriaMala {
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CorpoItemMala {
  name: string;
  description?: string;
  sortOrder: number;
  isDefault: boolean;
  categoryId: string;
}

/** `PANEL/06-mala.md` (catálogo) — `/v1/admin/packing`. */
@Injectable({ providedIn: 'root' })
export class MalaApiService {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<CategoriaDaMala[]>(`${API_ADMIN}/packing`);
  }

  editarCategoria(id: string, corpo: CorpoCategoriaMala) {
    return this.http.patch<CategoriaDaMala[]>(`${API_ADMIN}/packing/categories/${id}`, corpo);
  }

  editarItem(id: string, corpo: CorpoItemMala) {
    return this.http.patch<CategoriaDaMala[]>(`${API_ADMIN}/packing/items/${id}`, corpo);
  }
}
