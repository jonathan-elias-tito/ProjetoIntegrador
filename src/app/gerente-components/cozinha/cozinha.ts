import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { PedidoService } from '../../services/pedido';

@Component({
  selector: 'app-cozinha',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html',
  styleUrls: ['./cozinha.css']
})
export class CozinhaComponent implements OnInit, OnDestroy {
  private pedidoService = inject(PedidoService);
  private cdr = inject(ChangeDetectorRef);

  qtdAguardando: number = 0;
  qtdPreparando: number = 0;
  qtdProntos: number = 0;

  pedidosAguardando: any[] = [];
  pedidosPreparando: any[] = [];
  pedidosProntos: any[] = [];

  private subPedidos?: Subscription;

  ngOnInit(): void {
    this.ouvirPedidosCozinha();
  }

  ngOnDestroy(): void {
    this.subPedidos?.unsubscribe();
  }

  ouvirPedidosCozinha(): void {
    this.subPedidos = this.pedidoService.observarPedidos().subscribe({ next: (lista) => {
      const temporarioAguardando: any[] = [];
      const temporarioPreparando: any[] = [];
      const temporarioProntos: any[] = [];

      [...(lista || [])].reverse().forEach((dados: any) => {
        {

          // Puxa o nome enviado pelo input do checkout do cliente
          const nomeDoCliente = dados['nomeCompleto'] || dados['cliente'] || 'Cliente Sem Nome';

          const pedidoFormatado = {
            id: dados['id'],
            numeroPedido: dados['numeroPedido'] || String(dados['id']),
            cliente: nomeDoCliente,
            itens: dados['itens'] || [],
            tipoPedido: dados['tipoEntrega'] || dados['tipoPedido'] || 'Comer no Local',
            hora: dados['dataHora'] ? dados['dataHora'].split(' ')[1]?.substring(0, 5) : '00:00',
            status: (dados['status'] || 'recebido').toLowerCase().trim()
          };

          // Distribui nas raias com base no status salvo no banco
          if (pedidoFormatado.status === 'recebido' || pedidoFormatado.status === 'aguardando') {
            temporarioAguardando.push(pedidoFormatado);
          } else if (pedidoFormatado.status === 'preparando' || pedidoFormatado.status === 'na cozinha') {
            temporarioPreparando.push(pedidoFormatado);
          } else if (pedidoFormatado.status === 'pronto') {
            temporarioProntos.push(pedidoFormatado);
          }
        }
      });

      this.pedidosAguardando = temporarioAguardando;
      this.pedidosPreparando = temporarioPreparando;
      this.pedidosProntos = temporarioProntos;

      this.atualizarContadores();
    }, error: (erro) => {
      console.error("Erro ao escutar pedidos na cozinha:", erro);
    }});
  }

  atualizarContadores(): void {
    this.qtdAguardando = this.pedidosAguardando.length;
    this.qtdPreparando = this.pedidosPreparando.length;
    this.qtdProntos = this.pedidosProntos.length;
    this.cdr.detectChanges();
  }
}
