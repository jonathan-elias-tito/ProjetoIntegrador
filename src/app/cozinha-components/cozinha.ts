import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';
import { FaturamentoService } from '../services/faturamento';@Component({
  selector: 'app-cozinha',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html',
  styleUrl: './cozinha.css'
})
export class CozinhaComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private router: Router = inject(Router);
  private faturamentoService = inject(FaturamentoService); // Injetando o faturamento

  pedidosRecebidos: any[] = [];
  pedidosPreparando: any[] = [];
  pedidosProntos: any[] = [];

  // Controla se o expediente acabou (Loja fechada E sem pedidos pendentes)
  lojaAberta: boolean = true;
  expedienteEncerrado: boolean = false;

  private unsubPedidos: any;
  private unsubStatus: any;

  ngOnInit(): void {
    this.ouvirStatusLoja();
    this.ouvirPedidosCozinha();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
    if (this.unsubStatus) this.unsubStatus();
  }

  ouvirStatusLoja(): void {
    const statusRef = doc(this.firestore, 'configuracao', 'statusRestaurante');
    this.unsubStatus = onSnapshot(statusRef, (docSnap) => {
      if (docSnap.exists()) {
        this.lojaAberta = docSnap.data()['aberto'] ?? true;
        this.verificarFimExpediente();
      }
    });
  }

  verificarFimExpediente(): void {
    // Só encerra o expediente se a loja estiver fechada E não houver nenhum pedido nas listas
    const semPedidos = this.pedidosRecebidos.length === 0 &&
                        this.pedidosPreparando.length === 0 &&
                        this.pedidosProntos.length === 0;

    this.expedienteEncerrado = !this.lojaAberta && semPedidos;
    this.cdr.detectChanges();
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

      this.verificarFimExpediente();
    });
  }

  logout(): void {
    this.router.navigate(['/']);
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
    // Busca o objeto do pedido na lista de prontos para extrair o valor ('total')
    const pedido = this.pedidosProntos.find(p => p.id === pedidoId);

    const pedidoDoc = doc(this.firestore, 'pedidos', pedidoId);
    await updateDoc(pedidoDoc, { status: 'Finalizado' });

    // 🚀 ADICIONADO: Se o pedido existir localmente, computa a venda de balcão direto no faturamento
    if (pedido) {
      const valorDoPedido = pedido.total || 0;
      await this.faturamentoService.somarAoFaturamentoDiario(valorDoPedido);
    }
  }

  async entregarParaMotoboy(pedidoId: string) {
    // Muda o status para disponibilizar para o motoboy.
    // O faturamento NÃO é chamado aqui pois o motoboy somará ao concluir na rua.
    const pedidoDoc = doc(this.firestore, 'pedidos', pedidoId);
    await updateDoc(pedidoDoc, { status: 'Aguardando Coleta' });
  }
}
