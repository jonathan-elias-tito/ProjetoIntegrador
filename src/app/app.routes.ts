import { Routes } from '@angular/router';
import { EstoqueComponent } from './gerente-componetns/estoque/estoque';
import { CardapioComponent } from './gerente-componetns/cardapio/cardapio';
import { DashboardComponent } from './gerente-componetns/dashboard/dashboard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'estoque', component: EstoqueComponent },
  { path: 'cardapio', component: CardapioComponent }
];
