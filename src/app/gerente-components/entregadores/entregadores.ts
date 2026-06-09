import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-entregadores',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entregadores.html',
  styleUrls: ['./entregadores.css']
})
export class EntregadoresComponent implements OnInit, OnDestroy {

  pedidosAguardando: any[] = [];
  pedidosEmEntrega: any[] = [];
  pedidosEntregues: any[] = [];

  qtdAguardando: number = 0;
  qtdEmEntrega: number = 0;
  qtdEntregues: number = 0;

  private unsubPedidos: any;

  constructor(
    private firestore: Firestore,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.ouvirPedidosNoFirestore();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
  }

  ouvirPedidosNoFirestore(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const todosPedidos: any[] = [];

      snapshot.forEach(docSnap => {
        const item = docSnap.data() as Record<string, any>;
        todosPedidos.push({ id: docSnap.id, ...item });
      });

      // Filtra os pedidos pelos estados corretos do banco de dados
      this.pedidosAguardando = todosPedidos.filter(p => p['status'] === 'pronto' || !p['status']);
      this.pedidosEmEntrega = todosPedidos.filter(p => p['status'] === 'em_rota');
      this.pedidosEntregues = todosPedidos.filter(p => p['status'] === 'entregue');

      // Atualiza os contadores em tempo real
      this.qtdAguardando = this.pedidosAguardando.length;
      this.qtdEmEntrega = this.pedidosEmEntrega.length;
      this.qtdEntregues = this.pedidosEntregues.length;

      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao ler pedidos para entrega:', err));
  }

  biparQRCodeFalso(pedidoId: string): void {
    alert('Simulando leitura de QR Code... 📸 [BIP!] Entrega iniciada com sucesso!');

    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);
    updateDoc(pedidoDocRef, { status: 'em_rota' })
      .then(() => console.log('Pedido em rota de entrega!'))
      .catch(err => console.error('Erro ao iniciar entrega:', err));
  }

  finalizarEntrega(pedidoId: string): void {
    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);
    updateDoc(pedidoDocRef, { status: 'entregue' })
      .then(() => {
        alert('Entrega concluída com sucesso! 🎉');
      })
      .catch(err => console.error('Erro ao finalizar entrega:', err));
  }
}
