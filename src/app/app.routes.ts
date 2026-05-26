import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'informacoes-generais',
    loadComponent: () => import('./gerente-componetns/dashboard/dashboard').then(m => m.DashboardComponent)
  },
  {
    path: 'estoque',
    loadComponent: () => import('./gerente-componetns/estoque/estoque').then(m => m.EstoqueComponent)
  },
  {
    path: 'cardapio',
    loadComponent: () => import('./gerente-componetns/cardapio/cardapio').then(m => m.CardapioComponent)
  },
  {
    path: 'clientes',
    loadComponent: () => import('./gerente-componetns/clientes/clientes').then(m => m.ClientesComponent)
  },
  {
    path: 'cozinha',
    loadComponent: () => import('./gerente-componetns/cozinha/cozinha').then(m => m.CozinhaComponent)
  },
  {
    path: 'entregadores',
    loadComponent: () => import('./gerente-componetns/entregadores/entregadores').then(m => m.EntregadoresComponent)
  },
  {
    path: '',
    redirectTo: 'informacoes-gerais',
    pathMatch: 'full'
  }
];
