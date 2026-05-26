import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="container">
      <h1 class="title">📊 Informações Gerais</h1>
      <div class="card-group">
        <div class="card">
          <h3 class="card-title">Vendas Hoje</h3>
          <p class="card-value value-green">R$ 1.250,00</p>
        </div>
        <div class="card">
          <h3 class="card-title">Pedidos Ativos</h3>
          <p class="card-value value-orange">12</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: sans-serif; }
    .title { color: #333; margin-bottom: 20px; }
    .card-group { display: flex; gap: 20px; flex-wrap: wrap; }
    .card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); flex: 1; min-width: 200px; }
    .card-title { margin: 0; color: #666; }
    .card-value { font-size: 1.8em; font-weight: bold; margin: 10px 0 0 0; }
    .value-green { color: #00a86b; }
    .value-orange { color: #ff9f43; }
  `]
})
export class DashboardComponent {}
