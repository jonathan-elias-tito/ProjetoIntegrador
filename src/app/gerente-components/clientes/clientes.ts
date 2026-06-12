import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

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
  formaPagamento: string;
  // 🌟 ADICIONADO: Propriedades exatas mapeadas para o seu HTML antigo
  meioPagamento: string;
  ultimoPedidoCodigo: string;
  temPedidoAtivo: boolean;
  statusVinculo: string;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './clientes.html',
  styleUrls: ['./clientes.css']
})
export class ClientesComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  clientes: Cliente[] = [];
  totalClientes: number = 0;
  private unsubPedidos: any;

  ngOnInit(): void {
    this.escutarPedidosParaClientes();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) {
      this.unsubPedidos();
    }
  }

  escutarPedidosParaClientes(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const mapaClientes: { [nome: string]: Cliente } = {};

      snapshot.forEach((docSnap) => {
        if (docSnap.exists()) {
          const dados = docSnap.data();

          const nomeCliente = dados['nomeCompleto'] || dados['cliente'] || dados['nomeCliente'] || 'Cliente Anônimo';
          const valorPedido = Number(dados['total'] || dados['valorTotal'] || 0);

          // Tratamento de Status e Cores das Badges
          const statusRaw = (dados['status'] || 'recebido').toLowerCase().trim();
          let statusFormatado = 'Aguardando';
          let corBadge = '#0056cc';

          if (statusRaw === 'recebido') {
            statusFormatado = 'Recebido';
            corBadge = '#0056cc';
          } else if (statusRaw === 'preparando') {
            statusFormatado = 'Em Preparação';
            corBadge = '#dd6b20';
          } else if (statusRaw === 'pronto') {
            statusFormatado = 'Pronto';
            corBadge = '#38a169';
          }

          const pagamento = dados['formaPagamento'] || dados['pagamento'] || 'NÃO INFORMADO';
          const numPedidoReal = dados['numeroPedido'] || docSnap.id.substring(0, 4).toUpperCase();

          // Define se o cliente tem um pedido rolando no dia
          const pedidoAtivo = statusRaw !== 'entregue' && statusRaw !== 'finalizado';

          if (!mapaClientes[nomeCliente]) {
            mapaClientes[nomeCliente] = {
              id: docSnap.id.substring(0, 6).toUpperCase(),
              nome: nomeCliente,
              inicial: nomeCliente.charAt(0).toUpperCase(),
              totalPedidos: 0,
              totalGasto: 0,
              ultimoPedido: {
                numero: `#${numPedidoReal}`,
                status: statusFormatado,
                corStatus: corBadge
              },
              formaPagamento: pagamento,
              // Mapeamentos para as variáveis reclamadas no erro do HTML:
              meioPagamento: pagamento,
              ultimoPedidoCodigo: numPedidoReal,
              temPedidoAtivo: pedidoAtivo,
              statusVinculo: statusFormatado
            };
          } else {
            // Se o cliente já está no mapa, atualiza os dados com base no pedido mais recente encontrado
            mapaClientes[nomeCliente].ultimoPedido = {
              numero: `#${numPedidoReal}`,
              status: statusFormatado,
              corStatus: corBadge
            };
            mapaClientes[nomeCliente].meioPagamento = pagamento;
            mapaClientes[nomeCliente].ultimoPedidoCodigo = numPedidoReal;
            mapaClientes[nomeCliente].temPedidoAtivo = pedidoAtivo || mapaClientes[nomeCliente].temPedidoAtivo;
            mapaClientes[nomeCliente].statusVinculo = statusFormatado;
          }

          mapaClientes[nomeCliente].totalPedidos += 1;
          mapaClientes[nomeCliente].totalGasto += valorPedido;
        }
      });

      this.clientes = Object.values(mapaClientes);
      this.totalClientes = this.clientes.length;

      this.cdr.detectChanges();
    });
  }
}
