import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { PedidoService } from '../../services/pedido';

@Component({
  selector: 'app-cliente-pedidos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedidos.html',
  styleUrls: ['./pedidos.css']
})
export class PedidosClienteComponent implements OnInit, OnDestroy {
  private pedidoService = inject(PedidoService);
  private cdr = inject(ChangeDetectorRef);

  meusPedidos: any[] = [];
  private subPedidos?: Subscription;

  ngOnInit(): void {
    this.ouvirPedidosDoCliente();
  }

  ngOnDestroy(): void {
    this.subPedidos?.unsubscribe();
  }

  ouvirPedidosDoCliente(): void {
    this.subPedidos = this.pedidoService.observarPedidos().subscribe({
      next: (lista) => {
        // Mostra só os pedidos feitos neste navegador (o código de entrega é pessoal)
        const meusIds: number[] = JSON.parse(localStorage.getItem('meus_pedidos') || '[]');
        this.meusPedidos = (lista || [])
          .filter(p => meusIds.includes(p.id))
          .map(p => ({ ...p, nomeCliente: p.nomeCompleto }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao buscar pedidos:', err)
    });
  }
}
