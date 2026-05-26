import { Component } from '@angular/core';

@Component({
  selector: 'app-entregadores',
  standalone: true,
  template: `
    <div class="container">
      <h1 class="title">🚚 Status dos Entregadores</h1>
      <p class="subtitle">Acompanhamento de entregas externas.</p>
      <div class="driver-card">
        <div>
          <h3>Carlos Motoboy</h3>
          <p>Rota: Centro</p>
        </div>
        <span class="status-badge">● Em Rota</span>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: sans-serif; }
    .title { color: #333; margin: 0 0 5px 0; }
    .subtitle { color: #666; margin: 0; }
    .driver-card { background: white; padding: 15px; border-radius: 8px; margin-top: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center; }
    .driver-card h3 { margin: 0; color: #333; }
    .driver-card p { margin: 5px 0 0 0; color: #888; font-size: 0.9em; }
    .status-badge { color: #00a86b; font-weight: bold; }
  `]
})
export class EntregadoresComponent {}
