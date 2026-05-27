import { Routes } from '@angular/router';
import { EstoqueComponent } from './gerente-componetns/estoque/estoque';
import { CardapioComponent } from './gerente-componetns/cardapio/cardapio';
import { DashboardComponent } from './gerente-componetns/dashboard/dashboard';
import { ClientesComponent } from './gerente-componetns/clientes/clientes'; // <--- 1. ADICIONE ESSA IMPORTAÇÃO

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'estoque', component: EstoqueComponent },
  { path: 'cardapio', component: CardapioComponent },
  { path: 'clientes', component: ClientesComponent } // <--- 2. ADICIONE ESSA ROTA AQUI
];
