import { Routes } from '@angular/router';

// IMPORTS DOS SEUS COMPONENTES (Certifique-se de que os caminhos das pastas estão corretos)
import { DashboardComponent } from './gerente-componetns/dashboard/dashboard';
import { EstoqueComponent } from './gerente-componetns/estoque/estoque';
import { CardapioComponent } from './gerente-componetns/cardapio/cardapio';
import { ClientesComponent } from './gerente-componetns/clientes/clientes';
import { CozinhaComponent } from './gerente-componetns/cozinha/cozinha';
import { EntregadoresComponent } from './gerente-componetns/entregadores/entregadores';

export const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'estoque', component: EstoqueComponent },
  { path: 'cardapio', component: CardapioComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'cozinha', component: CozinhaComponent },
  { path: 'entregadores', component: EntregadoresComponent },

  // Rota padrão para caso a URL venha vazia, jogar o usuário direto no dashboard
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];
