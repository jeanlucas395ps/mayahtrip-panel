import { Component, input, output } from '@angular/core';

/** Interruptor on/off reutilizável — métodos de pagamento, flags de plataforma, fontes de ingestão. */
@Component({
  selector: 'mt-toggle',
  templateUrl: './toggle.html',
  styleUrl: './toggle.css',
  host: {
    role: 'switch',
    '[attr.aria-checked]': 'ligado()',
    '[attr.aria-disabled]': 'desabilitado()',
    '[class.mt-toggle--ligado]': 'ligado()',
    '[class.mt-toggle--desabilitado]': 'desabilitado()',
    tabindex: '0',
    '(click)': 'alternar()',
    '(keydown.enter)': 'alternar()',
    '(keydown.space)': 'alternar($event)',
  },
})
export class Toggle {
  readonly ligado = input(false);
  readonly desabilitado = input(false);
  readonly mudou = output<boolean>();

  alternar(evento?: Event): void {
    evento?.preventDefault();
    if (this.desabilitado()) return;
    this.mudou.emit(!this.ligado());
  }
}
