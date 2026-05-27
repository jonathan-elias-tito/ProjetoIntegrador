import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styles: [] // Remove o erro do arquivo de CSS que não existe
})
export class DashboardComponent implements OnInit {

  // Controle de funcionamento
  restauranteAberto: boolean = false;

  // Variáveis financeiras exigidas pelo seu HTML
  faturamentoHoje: number = 1250.00;
  custosTotais: number = 450.00;
  lucroLiquido: number = 800.00;
  margemLucro: number = 64.0;
  pedidosHoje: number = 42;
  ticketMedio: number = 29.76;

  // Listas de pratos e gráficos exigidas pelo seu HTML
  pratosMaisVendidos: any[] = [
    { nome: 'X-Burger Prime', vendas: 18 },
    { nome: 'Batata Rústica', vendas: 14 }
  ];

  pratosMenosVendidos: any[] = [
    { nome: 'Suco Natural Limão', vendas: 2 },
    { nome: 'Salada Simples', vendas: 1 }
  ];

  pratosPerformance: any[] = [
    { nome: 'Dom', vendas: 20 },
    { nome: 'Seg', vendas: 35 },
    { nome: 'Ter', vendas: 42 }
  ];

  maxVendasGrafico: number = 50;

  custosDetalhados: any[] = [
    { categoria: 'Ingredientes', valor: 300.00 },
    { categoria: 'Embalagens', valor: 150.00 }
  ];

  constructor() { }

  ngOnInit(): void { }

  // Função do botão de alternar status
  toggleStatusRestaurante(): void {
    this.restauranteAberto = !this.restauranteAberto;
  }
}
