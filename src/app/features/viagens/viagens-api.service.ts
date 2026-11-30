import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_ADMIN } from '../../core/http/api-base';

export interface ParticipanteViagem {
  displayName: string;
  partyKind: string;
  role: string | null;
}

export interface Viagem {
  id: string;
  title: string;
  ownerName: string;
  ownerEmail: string;
  destinations: string[];
  startDate: string | null;
  endDate: string | null;
  durationDays: number | null;
  status: string;
  startMode: string;
  isActive: boolean;
  visibility: 'public' | 'private';
  participants: ParticipanteViagem[];
  description: string | null;
  adultCount: number;
  childCount: number;
  budgetAmount: string | null;
  budgetCurrency: string | null;
  hasCover: boolean;
}

export interface ParadaDoRoteiro {
  id: string;
  placeId: string | null;
  title: string | null;
  sortOrder: number;
  startTime: string | null;
  durationMinutes: number | null;
  done: boolean;
}

export interface DeslocamentoDoRoteiro {
  id: string;
  fromStopId: string | null;
  toStopId: string | null;
  transportType: string | null;
  durationSeconds: number | null;
}

export interface DiaDoRoteiro {
  id: string;
  dayNumber: number;
  date: string | null;
  title: string | null;
  destinationId: string | null;
  stops: ParadaDoRoteiro[];
  transfers: DeslocamentoDoRoteiro[];
}

export interface RoteiroDaViagem {
  id: string | null;
  days: DiaDoRoteiro[];
}

export interface CotaDoGasto {
  participantId: string;
  displayName: string;
  allocationType: string;
  allocationValue: number | null;
  shareAmount: number;
}

export interface GastoDaViagem {
  id: string;
  title: string;
  description: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  amountOriginal: number;
  currencyOriginal: string;
  amountDisplay: number;
  expenseDate: string | null;
  context: string;
  isEstimate: boolean;
  paidByParticipantId: string;
  paidByName: string;
  hasReceipt: boolean;
  splits: CotaDoGasto[];
}

export interface AcertoDaViagem {
  id: string;
  payerParticipantId: string;
  payerName: string;
  receiverParticipantId: string;
  receiverName: string;
  amount: number;
  currency: string;
  amountDisplay: number;
  undone: boolean;
}

export interface SaldoDaViagem {
  participantId: string;
  displayName: string;
  net: number;
}

export interface PainelDeGastosDaViagem {
  currency: string;
  total: number;
  budgetAmount: number | null;
  budgetCurrency: string | null;
  categories: { slug: string; name: string; total: number }[];
  balances: SaldoDaViagem[];
  expenses: GastoDaViagem[];
  settlements: AcertoDaViagem[];
}

export interface DocumentoDaViagem {
  id: string;
  name: string;
  documentType: string | null;
  mimeType: string | null;
  fileSize: number | null;
}

export interface LinkDaViagem {
  id: string;
  title: string;
  url: string;
  description: string | null;
}

export interface DocumentosDaViagem {
  documents: DocumentoDaViagem[];
  links: LinkDaViagem[];
}

export interface ItemDaMalaDaViagem {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  quantity: number;
  isPacked: boolean;
  notes: string | null;
}

export interface VistanteDaMalaDaViagem {
  participantId: string;
  displayName: string;
}

export interface MalaDaPessoaDaViagem {
  participantId: string;
  displayName: string;
  mine: boolean;
  canEdit: boolean;
  viewers: VistanteDaMalaDaViagem[];
  items: ItemDaMalaDaViagem[];
}

export interface MalasDaViagem {
  bags: MalaDaPessoaDaViagem[];
}

export interface ItemDeCompraDaViagem {
  id: string;
  name: string;
  quantity: number;
  estimatedPrice: number | null;
  currency: string | null;
  storeName: string | null;
  url: string | null;
  isPurchased: boolean;
  expenseId: string | null;
}

export interface ComprasDaViagem {
  items: ItemDeCompraDaViagem[];
}

export interface FiltroViagem {
  q?: string;
  owner?: string;
  destination?: string;
  status?: string;
  startMode?: string;
  from?: string;
  to?: string;
  active?: string;
  visibility?: string;
}

/** `PANEL/03-viagens.md` — `/v1/admin/trips`. Lista não paginada hoje. */
@Injectable({ providedIn: 'root' })
export class ViagensApiService {
  private readonly http = inject(HttpClient);

  listar(filtro: FiltroViagem) {
    const params: Record<string, string> = {};
    for (const [chave, valor] of Object.entries(filtro)) {
      if (valor) params[chave] = valor;
    }
    return this.http.get<Viagem[]>(`${API_ADMIN}/trips`, { params });
  }

  ficha(id: string) {
    return this.http.get<Viagem>(`${API_ADMIN}/trips/${id}`);
  }

  definirAtiva(id: string, ativa: boolean) {
    return this.http.post<{ mensagem: string }>(`${API_ADMIN}/trips/${id}/${ativa ? 'activate' : 'deactivate'}`, {});
  }

  definirVisibilidade(id: string, visibility: 'public' | 'private') {
    return this.http.patch<Viagem>(`${API_ADMIN}/trips/${id}/visibility`, { visibility });
  }

  excluir(id: string) {
    return this.http.delete<{ mensagem: string }>(`${API_ADMIN}/trips/${id}`);
  }

  roteiro(id: string) {
    return this.http.get<RoteiroDaViagem>(`${API_ADMIN}/trips/${id}/itinerary`);
  }

  gastos(id: string) {
    return this.http.get<PainelDeGastosDaViagem>(`${API_ADMIN}/trips/${id}/expenses`);
  }

  documentos(id: string) {
    return this.http.get<DocumentosDaViagem>(`${API_ADMIN}/trips/${id}/documents`);
  }

  mala(id: string) {
    return this.http.get<MalasDaViagem>(`${API_ADMIN}/trips/${id}/packing`);
  }

  compras(id: string) {
    return this.http.get<ComprasDaViagem>(`${API_ADMIN}/trips/${id}/shopping`);
  }
}
