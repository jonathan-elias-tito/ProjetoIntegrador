import { Component } from '@angular/core';

@Component({
  selector: 'app-cozinha',
  standalone: true,
  template: `
    <div class="container">
      <h1 class="title">🍳 Painel da Cozinha</h1>
      <p class="subtitle">Fila de preparo dos pratos em tempo real.</p>
      <div class="order-card">
        <span class="badge">PREPARANDO</span>
        <h4>Pedido #4022 - 1x Hambúrguer Artesanal</h4>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: sans-serif; }
    .title { color: #333; margin: 0 0 5px 0; }
    .subtitle { color: #666; margin: 0; }
    .order-card { border-left: 4px solid #ff9f43; background: #fffcf8; padding: 15px; margin-top: 20px; border-radius: 0 8px 8px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
    .badge { background: #ff9f43; color: white; padding: 3px 8px; border-radius: 4px; font-size: 0.8em; font-weight: bold; }
    .order-card h4 { margin: 10px 0 0 0; color: #333; }
  `]
})
export class CozinhaComponent {}
