import { Component } from '@angular/core';

@Component({
  selector: 'app-clientes',
  standalone: true,
  template: `
    <div class="container">
      <h1 class="title">👥 Cadastro de Clientes</h1>
      <p class="subtitle">Visualização dos clientes mais frequentes.</p>
      <ul class="client-list">
        <li class="client-item">
          <strong>Jonathan Silva</strong> - jonathan&#64;email.com
        </li>
      </ul>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: sans-serif; }
    .title { color: #333; margin: 0 0 5px 0; }
    .subtitle { color: #666; margin: 0; }
    .client-list { list-style: none; padding: 0; margin-top: 20px; }
    .client-item { background: white; padding: 15px; margin-bottom: 10px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
  `]
})
export class ClientesComponent {}
