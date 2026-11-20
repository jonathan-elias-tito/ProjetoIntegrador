import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

interface Cliente {
  id: string;
  nome: string;
  inicial: string;
  totalPedidos: number;
  totalGasto: number;
  formaPagamento: string;
  ultimoPedidoCodigo: string;
  tipoConsumo: string;      // Nova funcionalidade mapeada
  foiEntregue: boolean;     // Nova funcionalidade mapeada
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

          // Mapeamento dinâmico inteligente das novas propriedades
          const tipoOrigem = dados['tipoConsumo'] || dados['tipo'] || dados['origem'] || 'Entrega';

          const statusRaw = (dados['status'] || 'recebido').toLowerCase().trim();
          const verifEntregue = statusRaw === 'entregue' || statusRaw === 'finalizado' || statusRaw === 'pronto';

          const pagamento = dados['formaPagamento'] || dados['pagamento'] || 'NÃO INFORMADO';
          const numPedidoReal = dados['numeroPedido'] || docSnap.id.substring(0, 4).toUpperCase();

          if (!mapaClientes[nomeCliente]) {
            mapaClientes[nomeCliente] = {
              id: docSnap.id.substring(0, 6).toUpperCase(),
              nome: nomeCliente,
              inicial: nomeCliente.charAt(0).toUpperCase(),
              totalPedidos: 1,
              totalGasto: valorPedido,
              formaPagamento: pagamento,
              ultimoPedidoCodigo: numPedidoReal,
              tipoConsumo: tipoOrigem,
              foiEntregue: verifEntregue
            };
          } else {
            // Incrementa acumulados e atualiza com informações do pedido mais recente
            mapaClientes[nomeCliente].totalPedidos += 1;
            mapaClientes[nomeCliente].totalGasto += valorPedido;
            mapaClientes[nomeCliente].formaPagamento = pagamento;
            mapaClientes[nomeCliente].ultimoPedidoCodigo = numPedidoReal;
            mapaClientes[nomeCliente].tipoConsumo = tipoOrigem;
            mapaClientes[nomeCliente].foiEntregue = verifEntregue;
          }
        }
      });

      this.clientes = Object.values(mapaClientes);
      this.totalClientes = this.clientes.length;

      this.cdr.detectChanges();
    });
  }
}
