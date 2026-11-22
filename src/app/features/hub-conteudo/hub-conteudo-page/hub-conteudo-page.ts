import { Component, inject, signal } from '@angular/core';
import { TranslationService } from '../../../core/i18n/translation.service';
import { FontesPage } from '../fontes-page/fontes-page';
import { ItensPage } from '../itens-page/itens-page';

type Aba = 'fontes' | 'itens';

@Component({
  selector: 'app-hub-conteudo-page',
  imports: [FontesPage, ItensPage],
  templateUrl: './hub-conteudo-page.html',
  styleUrl: './hub-conteudo-page.css',
})
export class HubConteudoPage {
  protected readonly i18n = inject(TranslationService);
  protected readonly aba = signal<Aba>('fontes');
}
