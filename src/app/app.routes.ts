import { Routes } from '@angular/router';

// IMPORTS DO GERENTE
import { DashboardComponent } from './gerente-componetns/dashboard/dashboard';
import { EstoqueComponent } from './gerente-componetns/estoque/estoque';
import { CardapioComponent } from './gerente-componetns/cardapio/cardapio';
import { ClientesComponent } from './gerente-componetns/clientes/clientes';
import { CozinhaComponent } from './gerente-componetns/cozinha/cozinha';
import { EntregadoresComponent } from './gerente-componetns/entregadores/entregadores';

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
