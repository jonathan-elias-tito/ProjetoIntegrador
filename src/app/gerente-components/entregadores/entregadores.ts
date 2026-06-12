import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-entregadores',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entregadores.html',
  styleUrl: './entregadores.css'
})
export class EntregadoresComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  // Variáveis declaradas exatamente como o HTML precisa
  pedidosAguardandoEntregador: any[] = [];
  pedidosEmRota: any[] = [];
  pedidosEntregues: any[] = [];

  private unsubPedidos: any;

  ngOnInit(): void {
    this.ouvirPedidosEntregas();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
  }

  ouvirPedidosEntregas(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const aguardando: any[] = [];
      const emRota: any[] = [];
      const entregues: any[] = [];

      snapshot.forEach(docSnap => {
        if (docSnap.exists()) {
          const dados = docSnap.data();
          const pedido = {
            id: docSnap.id,
            numeroPedido: dados['numeroPedido'] || '00000',
            status: dados['status'] || 'Recebido',
            tipoEntrega: dados['tipoEntrega'] || 'Entrega',
            nomeCliente: dados['nomeCompleto'] || dados['nomeCliente'] || 'Cliente Sem Nome',
            meioPagamento: dados['meioPagamento'] || dados['formaPagamento'] || 'Não Informado',
            rua: dados['rua'] || '',
            numero: dados['numero'] || '',
            bairro: dados['bairro'] || ''
          };

          // Filtra apenas se for do tipo 'Entrega'
          if (pedido.tipoEntrega === 'Entrega') {
            const statusLimpo = pedido.status.toLowerCase().trim();

            if (statusLimpo === 'aguardando coleta' || statusLimpo === 'pronto') {
              aguardando.push(pedido);
            } else if (statusLimpo === 'em entrega' || statusLimpo === 'em rota') {
              emRota.push(pedido);
            } else if (statusLimpo === 'finalizado' || statusLimpo === 'entregue') {
              entregues.push(pedido);
            }
          }
        }
      });

      // Atualiza as variáveis monitoradas
      this.pedidosAguardandoEntregador = aguardando;
      this.pedidosEmRota = emRota;
      this.pedidosEntregues = entregues;

      // Força o Angular a renderizar as novidades na tela
      this.cdr.detectChanges();
    });
  }
}
