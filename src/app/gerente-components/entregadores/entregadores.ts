import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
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
  private firestore: Firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  pedidosAguardando: any[] = [];
  pedidosEmEntrega: any[] = [];
  pedidosEntregues: any[] = [];

  qtdAguardando: number = 0;
  qtdEmEntrega: number = 0;
  qtdEntregues: number = 0;

  private unsubPedidos: any;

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
        todosPedidos.push({ id: docSnap.id, ...docSnap.data() });
      });

      this.pedidosAguardando = todosPedidos.filter(p => p.status === 'Pronto' || p.status === 'pronto' || !p.status);
      this.pedidosEmEntrega = todosPedidos.filter(p => p.status === 'Em entrega' || p.status === 'em_rota');
      this.pedidosEntregues = todosPedidos.filter(p => p.status === 'entregue' || p.status === 'Concluído');

      this.qtdAguardando = this.pedidosAguardando.length;
      this.qtdEmEntrega = this.pedidosEmEntrega.length;
      this.qtdEntregues = this.pedidosEntregues.length;

      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao ler pedidos para entrega:', err));
  }

  biparQRCodeFalso(pedidoId: string): void {
    alert('Simulando leitura de QR Code... 📸 [BIP!] Entrega iniciada com sucesso!');
    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);

    updateDoc(pedidoDocRef, { status: 'Em entrega' })
      .catch(err => console.error('Erro ao iniciar entrega:', err));
  }

  finalizarEntrega(pedidoId: string): void {
    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);

    updateDoc(pedidoDocRef, { status: 'entregue' })
      .then(() => alert('Entrega concluída com sucesso! 🎉'))
      .catch(err => console.error('Erro ao finalizar entrega:', err));
  }
}
