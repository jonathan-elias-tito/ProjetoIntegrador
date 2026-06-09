import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cozinha-gerente',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html',
  styleUrls: ['./cozinha.css']
})
export class CozinhaComponent implements OnInit {

  // Contadores para os cards superiores
  qtdAguardando: number = 0;
  qtdPreparando: number = 0;
  qtdProntos: number = 2; // Exemplo iniciando com 2 conforme sua foto

  // Listas separadas para organizar o fluxo de produção do painel
  pedidosAguardando: any[] = [];
  pedidosPreparando: any[] = [];
  pedidosProntos: any[] = [
    {
      id: '1',
      cliente: 'João Silva',
      prato: 'Filé Mignon Grelhado',
      qtd: 1,
      itens: [
        { nome: 'Filé Mignon Grelhado', quantidade: 1 },
        { nome: 'Salada Caesar', quantidade: 1 }
      ]
    }
  ];

  constructor() {}

  ngOnInit(): void {
    this.atualizarContadores();
  }

  atualizarContadores(): void {
    this.qtdAguardando = this.pedidosAguardando.length;
    this.qtdPreparando = this.pedidosPreparando.length;
    this.qtdProntos = this.pedidosProntos.length;
  }
}
