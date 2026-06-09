import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-entregadores-operacional',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './entregadores.html',
  styleUrls: ['./entregadores.css']
})
export class EntregadoresOperacionalComponent implements OnInit, OnDestroy {
  abaAtiva: string = 'recebimento';
  pedidosDisponiveis: any[] = [];
  meusPedidosAceitos: any[] = [];
  nomeEntregadorLogado: string = 'Carlos Motoboy';

  exibirModalCodigo: boolean = false;
  pedidoParaFinalizarId: string = '';
  codigoDigitado: string = '';
  codigoIncorreto: boolean = false;

  private unsubPedidos: any;

  constructor(
    private firestore: Firestore,
    private cdr: ChangeDetectorRef,
    private router: Router // 👇 Injetado o Router para fazer a navegação de saída
  ) {}

  ngOnInit(): void {
    this.ouvirPedidosNoFirestore();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
  }

  ouvirPedidosNoFirestore(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const disponiveis: any[] = [];
      const aceitosPorMim: any[] = [];

      snapshot.forEach(docSnap => {
        const item = docSnap.data() as Record<string, any>;
        const pedido: any = { id: docSnap.id, ...item };

        if (pedido.status === 'pronto') {
          disponiveis.push(pedido);
        } else if (pedido.status === 'em_rota' && pedido.entregador === this.nomeEntregadorLogado) {
          aceitosPorMim.push(pedido);
        }
      });

      this.pedidosDisponiveis = disponiveis;
      this.meusPedidosAceitos = aceitosPorMim;
      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao escutar pedidos:', err));
  }

  mudarAba(aba: string): void {
    this.abaAtiva = aba;
  }

  voltarSelecao(): void {
    this.router.navigate(['/selecao']); // 👈 Faz o botão Sair voltar à tela inicial
  }

  aceitarPedido(pedidoId: string): void {
    const pedidoDocRef = doc(this.firestore, 'pedidos', pedidoId);
    updateDoc(pedidoDocRef, {
      status: 'em_rota',
      entregador: this.nomeEntregadorLogado
    })
    .then(() => {
      this.abaAtiva = 'entregas';
    })
    .catch(err => console.error('Erro ao aceitar pedido:', err));
  }

  abrirModalConfirmacao(pedidoId: string): void {
    this.pedidoParaFinalizarId = pedidoId;
    this.codigoDigitado = '';
    this.codigoIncorreto = false;
    this.exibirModalCodigo = true;
  }

  fecharModal(): void {
    this.exibirModalCodigo = false;
  }

  confirmarEntregaPorCodigo(): void {
    const pedido = this.meusPedidosAceitos.find(p => p.id === this.pedidoParaFinalizarId);
    const codigoDoBanco = pedido?.codigoEntrega || '3004204';

    if (this.codigoDigitado === codigoDoBanco) {
      const pedidoDocRef = doc(this.firestore, 'pedidos', this.pedidoParaFinalizarId);
      updateDoc(pedidoDocRef, { status: 'entregue' })
        .then(() => {
          alert('Entrega confirmada com sucesso! 🎉');
          this.exibirModalCodigo = false;
        })
        .catch(err => console.error('Erro ao finalizar pedido:', err));
    } else {
      this.codigoIncorreto = true;
      alert('Código incorreto!');
    }
  }
}
