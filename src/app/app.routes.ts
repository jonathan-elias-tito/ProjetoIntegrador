import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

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

  // ÁREA DO CLIENTE (ACESSO LIVRE)
  { path: 'cliente/cardapio', component: CardapioClienteComponent },
  { path: 'cliente/carrinho', component: CarrinhoClienteComponent },
  { path: 'cliente/pedidos', component: PedidosClienteComponent },

  // COZINHA OPERACIONAL (ACESSO LIVRE)
  { path: 'cozinha-tela', component: CozinhaComponent },

  // ÁREA DO ENTREGADOR (ACESSO LIVRE)
  {
    path: 'entregador-tela',
    component: EntregadoresOperacionalComponent,
    children: [
      { path: '', redirectTo: 'recebimento', pathMatch: 'full' },
      { path: 'recebimento', component: EntregadoresOperacionalComponent },
      { path: 'entregas', component: EntregadoresOperacionalComponent }
    ]
  },

  // ÁREA ADMINISTRATIVA DO DONO (PROTEGIDA)
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard(['dono'])] },
  { path: 'estoque', component: EstoqueComponent, canActivate: [authGuard(['dono'])] },
  { path: 'cardapio', component: CardapioComponent, canActivate: [authGuard(['dono'])] },
  { path: 'clientes', component: ClientesComponent, canActivate: [authGuard(['dono'])] }, // 🌟 Voltou ao normal
  { path: 'cozinha', component: CozinhaGerente, canActivate: [authGuard(['dono'])] },
  { path: 'entregadores', component: EntregadoresGerente, canActivate: [authGuard(['dono'])] },

  { path: '**', redirectTo: 'selecao' }
];
