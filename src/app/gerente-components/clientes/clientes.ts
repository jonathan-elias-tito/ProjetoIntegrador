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
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './clientes.html', // ✨ CORRIGIDO: Apontando para o HTML de clientes
  styleUrls: ['./clientes.css']   // ✨ CORRIGIDO: Apontando para o CSS de clientes
})
export class ClientesComponent implements OnInit, OnDestroy { // ✨ Exportação garantida para o app.routes.ts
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

          // Captura flexível do nome do cliente
          const nomeCliente = dados['nomeCompleto'] || dados['cliente'] || dados['nomeCliente'] || 'Cliente Anônimo';
          const valorPedido = Number(dados['total'] || dados['valorTotal'] || 0);

          const statusRaw = (dados['status'] || 'recebido').toLowerCase().trim();
          let statusFormatado = 'Aguardando';
          let corBadge = '#dd6b20';

          if (statusRaw === 'preparando') {
            statusFormatado = 'Em Preparação';
            corBadge = '#dd6b20';
          } else if (statusRaw === 'pronto') {
            statusFormatado = 'Pronto';
            corBadge = '#38a169';
          }

          const pagamento = dados['formaPagamento'] || dados['pagamento'] || 'Não Informado';

          if (!mapaClientes[nomeCliente]) {
            mapaClientes[nomeCliente] = {
              id: docSnap.id.substring(0, 6).toUpperCase(),
              nome: nomeCliente,
              inicial: nomeCliente.charAt(0).toUpperCase(),
              totalPedidos: 0,
              totalGasto: 0,
              ultimoPedido: {
                numero: `#${docSnap.id.substring(0, 4).toUpperCase()}`,
                status: statusFormatado,
                corStatus: corBadge
              },
              formaPagamento: pagamento
            };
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
