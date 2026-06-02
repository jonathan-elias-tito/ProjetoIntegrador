import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-cliente-pedidos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedidos.html',
  styles: []
})
export class PedidosClienteComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  pedidos: any[] = [];
  private unsubPedidos: any;

  ngOnInit(): void {
    this.ouvirPedidosNoFirestore();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) {
      this.unsubPedidos();
    }
  }

  ouvirPedidosNoFirestore(): void {
    try {
      const pedidosRef = collection(this.firestore, 'pedidos');

      this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
        const listaPedidos: any[] = [];

        snapshot.forEach(docSnap => {
          if (docSnap.exists()) {
            const dados = docSnap.data() as Record<string, any>;

            let itensTratados: any[] = [];
            const itensBrutos = dados['itens'] || dados['produtos'] || [];

            if (Array.isArray(itensBrutos)) {
              itensTratados = itensBrutos.map(item => ({
                quantidade: item['quantidade'] || item['qtd'] || 1,
                nome: item['nome'] || item['produto'] || 'Prato',
                preco: item['preco'] || item['valor'] || 0
              }));
            }

            listaPedidos.push({
              id: docSnap.id,
              numeroPedido: dados['numeroPedido'] || docSnap.id.substring(0, 5).toUpperCase(),
              dataHora: dados['dataHora'] || '02/06/2026, 15:04',
              status: dados['status'] || 'Recebido',
              tipoEntrega: dados['tipoEntrega'] || 'Entrega',
              endereco: dados['endereco'] || 'Rua das Flores, 123 - Centro - São Paulo/SP',
              total: dados['total'] || dados['valorTotal'] || 0,
              itens: itensTratados
            });
          }
        });

        this.pedidos = listaPedidos;
        this.cdr.detectChanges();
      }, (error) => {
        console.error('Erro ao escutar coleção de pedidos:', error);
      });
    } catch (err) {
      console.error('Erro na configuração da coleção:', err);
    }
  }
}
