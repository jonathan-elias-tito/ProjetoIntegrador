import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div style="display: flex; min-height: 100vh; font-family: system-ui, -apple-system, sans-serif;">

      <aside style="width: 260px; background: #141414; color: white; padding: 20px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <h2 style="margin: 0 0 5px 0; font-size: 1.5rem; font-weight: bold;">RestauranteApp</h2>
          <p style="margin: 0 0 30px 0; color: #888; font-size: 0.9rem;">Painel do Dono</p>

          <nav style="display: flex; flex-direction: column; gap: 8px;">
            <a routerLink="/dashboard" routerLinkActive="active-link" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; border-radius: 8px; font-weight: 500;">
              <span>📊</span> Informações Gerais
            </a>

            <a routerLink="/estoque" routerLinkActive="active-link" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; border-radius: 8px; font-weight: 500;">
              <span>📦</span> Estoque
            </a>

            <a routerLink="/cardapio" routerLinkActive="active-link" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; border-radius: 8px; font-weight: 500;">
              <span>⚔️</span> Cardápio
            </a>

            <a routerLink="/clientes" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; border-radius: 8px; font-weight: 500; opacity: 0.6; cursor: not-allowed;">
              <span>👤</span> Clientes
            </a>

            <a routerLink="/cozinha" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; border-radius: 8px; font-weight: 500; opacity: 0.6; cursor: not-allowed;">
              <span>🍳</span> Cozinha
            </a>

            <a routerLink="/entregadores" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; border-radius: 8px; font-weight: 500; opacity: 0.6; cursor: not-allowed;">
              <span>🛵</span> Entregadores
            </a>
          </nav>
        </div>

        <div>
          <a href="#" style="display: flex; align-items: center; gap: 12px; color: #bbb; text-decoration: none; padding: 12px 15px; font-weight: 500;">
            <span>🚪</span> Sair
          </a>
        </div>
      </aside>

      <main style="flex: 1; background: #f9f9f9; padding: 40px; overflow-y: auto;">
        <router-outlet></router-outlet>
      </main>

    </div>
  `,
  styles: [`
    /* Estilo para deixar o item ativo verde igualzinho ao seu print */
    .active-link {
      background: #00a86b !important;
      color: white !important;
    }
  `]
})
export class AppComponent {
  title = 'dark-kitchen';
}
