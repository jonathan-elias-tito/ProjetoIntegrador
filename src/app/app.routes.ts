import { Routes } from '@angular/router';

// IMPORTS DO GERENTE
import { DashboardComponent } from './gerente-components/dashboard/dashboard';
import { EstoqueComponent } from './gerente-components/estoque/estoque';
import { CardapioComponent } from './gerente-components/cardapio/cardapio';
import { ClientesComponent } from './gerente-components/clientes/clientes';
import { EntregadoresComponent } from './gerente-components/entregadores/entregadores';

// IMPORTS DA COZINHA
import { CozinhaComponent } from './cozinha-components/cozinha';

// IMPORTS DO CLIENTE
import { CardapioClienteComponent } from './cliente-components/cardapio/cardapio';
import { CarrinhoClienteComponent } from './cliente-components/carrinho/carrinho';
import { PedidosClienteComponent } from './cliente-components/pedidos/pedidos'; // <-- Rota Nova

// TELA INICIAL
import { SelecaoAcessosComponent } from './selecao-acessos/selecao-acessos';

export const routes: Routes = [
  { path: '', component: SelecaoAcessosComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'estoque', component: EstoqueComponent },
  { path: 'cardapio', component: CardapioComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'cozinha', component: CozinhaComponent },
  { path: 'entregadores', component: EntregadoresComponent },

  // ROTAS DO CLIENTE
  { path: 'cliente/cardapio', component: CardapioClienteComponent },
  { path: 'cliente/carrinho', component: CarrinhoClienteComponent },
  { path: 'cliente/pedidos', component: PedidosClienteComponent }, // <-- Rota Nova

  { path: '**', redirectTo: '' }
];
