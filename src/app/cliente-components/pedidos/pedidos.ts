import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-cliente-pedidos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedidos.html',
  styleUrls: ['./pedidos.css']
})
export class PedidosClienteComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  meusPedidos: any[] = [];
  private unsubPedidos: any;

  ngOnInit(): void {
    this.ouvirPedidosDoCliente();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
  }

  ouvirPedidosDoCliente(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const lista: any[] = [];
      snapshot.forEach(docSnap => {
        if (docSnap.exists()) {
          lista.push({ id: docSnap.id, ...docSnap.data() });
        }
      });

      // Ordenar ou tratar a lista se necessário antes de renderizar
      this.meusPedidos = lista;
      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao buscar pedidos:', err));
  }
}
