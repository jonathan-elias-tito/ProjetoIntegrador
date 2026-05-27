import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, collectionData } from '@angular/fire/firestore'; // <--- Importações do Firebase
import { Observable } from 'rxjs';

interface PedidoCliente {
  numero: string;
  status: string;
  corStatus: string;
}

interface Cliente {
  id: string;
  nome: string;
  inicial: string;
  totalPedidos: number;
  totalGasto: number;
  ultimoPedido: PedidoCliente;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './clientes.html',
  styles: []
})
export class ClientesComponent implements OnInit {

  // A lista agora começa vazia e vai carregar o que vier do banco de dados
  clientes: Cliente[] = [];
  totalClientes: number = 0;

  // Injetando o Firestore que você já configurou no projeto
  constructor(private firestore: Firestore) {}

  ngOnInit(): void {
    this.escutarClientesDoFirestore();
  }

  escutarClientesDoFirestore(): void {
    // 1. Aponta para a coleção 'clientes' lá no seu painel do Firebase
    const colecaoClientes = collection(this.firestore, 'clientes');

    // 2. O collectionData fica escutando o banco em tempo real. Mudar lá, muda na tela na hora!
    collectionData(colecaoClientes, { idField: 'id' }).subscribe((dados: any[]) => {
      this.clientes = dados as Cliente[];
      this.totalClientes = this.clientes.length;
    });
  }
}
