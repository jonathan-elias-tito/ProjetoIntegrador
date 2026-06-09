import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-cozinha',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html',
  styles: []
})
export class CozinhaComponent implements OnInit, OnDestroy {

  pedidosAguardando: any[] = [];
  pedidosPreparando: any[] = [];
  pedidosProntos: any[] = [];

  qtdAguardando: number = 0;
  qtdPreparando: number = 0;
  qtdProntos: number = 0;

  private unsubCozinha: any;

  constructor(
    private firestore: Firestore,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.ouvirPedidosDaCozinha();
  }

  ngOnDestroy(): void {
    if (this.unsubCozinha) this.unsubCozinha();
  }

  ouvirPedidosDaCozinha(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubCozinha = onSnapshot(pedidosRef, (snapshot) => {
      const todosPedidos: any[] = [];

      snapshot.forEach(docSnap => {
        const item = docSnap.data() as Record<string, any>;
        todosPedidos.push({ id: docSnap.id, ...item });
      });

      this.pedidosAguardando = todosPedidos.filter(p => p['status'] === 'aguardando' || !p['status']);
      this.pedidosPreparando = todosPedidos.filter(p => p['status'] === 'preparando');
      this.pedidosProntos = todosPedidos.filter(p => p['status'] === 'pronto');

      this.qtdAguardando = this.pedidosAguardando.length;
      this.qtdPreparando = this.pedidosPreparando.length;
      this.qtdProntos = this.pedidosProntos.length;

      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao escutar pedidos na cozinha:', err));
  }

  iniciarPreparacao(pedidoId: string): void {
    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);
    updateDoc(pedidoDocRef, { status: 'preparando' })
      .then(() => console.log('Pedido avançou para: Em preparação'))
      .catch(err => console.error('Erro ao atualizar para preparando:', err));
  }

  finalizarPreparacao(pedidoId: string): void {
    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);
    updateDoc(pedidoDocRef, { status: 'pronto' })
      .then(() => console.log('Pedido pronto! Enviado para os entregadores.'))
      .catch(err => console.error('Erro ao atualizar para pronto:', err));
  }
}
