import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-painel-cozinha',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html'
})
export class CozinhaPainelComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  pedidosRecebidos: any[] = [];
  pedidosPreparando: any[] = [];
  pedidosProntos: any[] = [];
  private unsubPedidos: any;

  ngOnInit(): void {
    this.ouvirPedidosCozinha();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
  }

  ouvirPedidosCozinha(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const recebidos: any[] = [];
      const preparando: any[] = [];
      const prontos: any[] = [];

      snapshot.forEach(docSnap => {
        if (docSnap.exists()) {
          const dados = docSnap.data();

          const pedido = {
            id: docSnap.id,
            numeroPedido: dados['numeroPedido'] || '00000',
            dataHora: dados['dataHora'] || '',
            status: dados['status'] || 'Recebido',
            tipoEntrega: dados['tipoEntrega'] || 'Entrega',
            nomeCliente: dados['nomeCompleto'] || dados['nomeCliente'] || 'Cliente Sem Nome',
            rua: dados['rua'] || '',
            numero: dados['numero'] || '',
            bairro: dados['bairro'] || '',
            itens: dados['itens'] || [],
            total: dados['total'] || 0
          };

          const statusLimpo = pedido.status.toLowerCase().trim();

          if (statusLimpo === 'recebido') {
            recebidos.push(pedido);
          } else if (statusLimpo === 'preparando') {
            preparando.push(pedido);
          } else if (statusLimpo === 'pronto') {
            prontos.push(pedido);
          }
        }
      });

      this.pedidosRecebidos = recebidos;
      this.pedidosPreparando = preparando;
      this.pedidosProntos = prontos;

      // Força o Angular a redesenhar as colunas na tela na hora
      this.cdr.detectChanges();
    });
  }

  async comecarPreparar(pedidoId: string) {
    const pedidoDoc = doc(this.firestore, 'pedidos', pedidoId);
    await updateDoc(pedidoDoc, { status: 'Preparando' });
  }

  async finalizarPreparo(pedidoId: string) {
    const pedidoDoc = doc(this.firestore, 'pedidos', pedidoId);
    await updateDoc(pedidoDoc, { status: 'Pronto' });
  }

  async despacharParaSalao(pedidoId: string) {
    const pedidoDoc = doc(this.firestore, 'pedidos', pedidoId);
    await updateDoc(pedidoDoc, { status: 'Finalizado' });
  }

  async entregarParaMotoboy(pedidoId: string) {
    const pedidoDoc = doc(this.firestore, 'pedidos', pedidoId);
    await updateDoc(pedidoDoc, { status: 'Saiu para entrega' });
  }
}
