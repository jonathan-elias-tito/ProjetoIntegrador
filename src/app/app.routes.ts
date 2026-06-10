import { Routes } from '@angular/router';

// 1. TELA DE SELEÇÃO INICIAL
import { SelecaoAcessosComponent } from './selecao-acessos/selecao-acessos';

// 2. COMPONENTES DA ÁREA DO CLIENTE
import { CardapioClienteComponent } from './cliente-components/cardapio/cardapio';
import { CarrinhoClienteComponent } from './cliente-components/carrinho/carrinho';
import { PedidosClienteComponent } from './cliente-components/pedidos/pedidos';

// 3. COMPONENTE DA COZINHA DOS COZINHEIROS
import { CozinhaComponent } from './cozinha-components/cozinha';

// 4. COMPONENTE OPERACIONAL DOS ENTREGADORES
import { EntregadoresOperacionalComponent } from './entregadores-components/entregadores';

// 5. COMPONENTES DO PAINEL DO DONO
import { DashboardComponent } from './gerente-components/dashboard/dashboard';
import { EstoqueComponent } from './gerente-components/estoque/estoque';
import { CardapioComponent } from './gerente-components/cardapio/cardapio';
import { ClientesComponent } from './gerente-components/clientes/clientes';
import { CozinhaComponent as CozinhaGerente } from './gerente-components/cozinha/cozinha';
import { EntregadoresComponent as EntregadoresGerente } from './gerente-components/entregadores/entregadores';

export const routes: Routes = [
  { path: '', redirectTo: 'selecao', pathMatch: 'full' },
  { path: 'selecao', component: SelecaoAcessosComponent },

  // ÁREA DO CLIENTE
  { path: 'cliente/cardapio', component: CardapioClienteComponent },
  { path: 'cliente/carrinho', component: CarrinhoClienteComponent },
  { path: 'cliente/pedidos', component: PedidosClienteComponent },

  // COZINHA OPERACIONAL
  { path: 'cozinha-tela', component: CozinhaComponent },

  // 🛵 ÁREA DO ENTREGADOR COM SUB-ROTAS INTEGRADAS
  {
    path: 'entregador-tela',
    component: EntregadoresOperacionalComponent,
    children: [
      { path: '', redirectTo: 'recebimento', pathMatch: 'full' },
      { path: 'recebimento', component: EntregadoresOperacionalComponent },
      { path: 'entregas', component: EntregadoresOperacionalComponent }
    ]
  },

  // ÁREA ADMINISTRATIVA DO DONO
  { path: 'dashboard', component: DashboardComponent },
  { path: 'estoque', component: EstoqueComponent },
  { path: 'cardapio', component: CardapioComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'cozinha', component: CozinhaGerente },
  { path: 'entregadores', component: EntregadoresGerente },

  { path: '**', redirectTo: 'selecao' }
];
