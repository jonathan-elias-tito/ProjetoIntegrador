import { Component } from '@angular/core';

@Component({
  selector: 'app-cardapio',
  standalone: true,
  template: `
    <div class="container">
      <h1 class="title">✂️ Gerenciar Cardápio</h1>
      <p class="subtitle">Pratos ativos no menu digital.</p>
      <div class="menu-item">
        <h3>🍔 Hambúrguer Artesanal</h3>
        <p>Preço: R$ 34,90</p>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: sans-serif; }
    .title { color: #333; margin: 0 0 5px 0; }
    .subtitle { color: #666; margin: 0; }
    .menu-item { margin-top: 20px; background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .menu-item h3 { margin: 0 0 5px 0; }
    .menu-item p { margin: 0; color: #888; }
  `]
})
export class CardapioComponent {}
