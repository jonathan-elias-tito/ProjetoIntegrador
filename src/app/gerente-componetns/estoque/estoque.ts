import { Component } from '@angular/core';

@Component({
  selector: 'app-estoque',
  standalone: true,
  template: `
    <div class="container">
      <h1 class="title">📦 Controle de Estoque</h1>
      <p class="subtitle">Lista de insumos e ingredientes do restaurante.</p>
      <table class="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantidade</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Arroz Integral</td>
            <td>25 kg</td>
            <td class="status-ok">Ok</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: sans-serif; }
    .title { color: #333; margin: 0 0 5px 0; }
    .subtitle { color: #666; margin: 0; }
    .table { width: 100%; border-collapse: collapse; margin-top: 20px; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .table th, .table td { padding: 12px; text-align: left; }
    .table thead { background: #f4f6f9; }
    .table tbody tr { border-top: 1px solid #eee; }
    .status-ok { color: green; font-weight: bold; }
  `]
})
export class EstoqueComponent {}
