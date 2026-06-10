import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-entregadores-operacional',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entregadores.html',
  styleUrls: ['./entregadores.css']
})
export class EntregadoresOperacionalComponent implements OnInit, OnDestroy {
  public router = inject(Router);
  private firestore: Firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  pedidosDisponiveis: any[] = [];
  meusPedidosAceitos: any[] = [];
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
        const data = docSnap.data();
        todosPedidos.push({
          id: docSnap.id,
          codigoConfirmacao: data['codigoConfirmacao'] || Math.floor(100000 + Math.random() * 900000).toString(),
          ...data
        });
      });

      // 🔍 ISSO VAI MOSTRAR NO CONSOLE (F12) TODOS OS PEDIDOS DO BANCO PRA VOCÊ VER O STATUS REAL DELES
      console.log('📌 TODOS OS PEDIDOS DO FIRESTORE ATUALIZADOS:', todosPedidos);

      // ABA RECEBIMENTO: Filtra por qualquer status comum de cozinha pronta E garante que nenhum entregador pegou ainda
      this.pedidosDisponiveis = todosPedidos.filter(p => {
        const statusValido =
          p.status === 'Pronto' ||
          p.status === 'pronto' ||
          p.status === 'Despachado' ||
          p.status === 'despachado' ||
          p.status === 'Pronto para entrega' ||
          p.status === 'Concluído' ||
          p.status === 'concluido' ||
          p.status === 'Finalizado';

        return statusValido && !p.entregadorNome;
      });

      // ABA ENTREGA: Pedidos que ESTÃO em rota com esse entregador
      this.meusPedidosAceitos = todosPedidos.filter(p => p.status === 'Em entrega' || p.status === 'em_rota');

      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao ler do Firestore:', err));
  }

  aceitarPedido(pedido: any): void {
    const nomeEntregador = prompt('Por favor, insira o seu nome para assumir esta entrega:');

    if (!nomeEntregador || nomeEntregador.trim() === '') {
      alert('Ação cancelada! É obrigatório colocar seu nome.');
      return;
    }

    const pedidoDocRef = doc(this.firestore, 'pedidos', pedido.id);

    // Altera o status para "Em entrega" e injeta o nome do entregador no documento do pedido
    updateDoc(pedidoDocRef, {
      status: 'Em entrega',
      entregadorNome: nomeEntregador.trim(),
      codigoConfirmacao: pedido.codigoConfirmacao
    }).then(() => {
      alert(`Sucesso! Pedido associado a você. Vá para a aba "Entregas".`);
    }).catch(err => console.error('Erro ao aceitar pedido:', err));
  }

  finalizarEntrega(pedido: any): void {
    const codigoDigitado = prompt(`Digite o Código de Confirmação de 6 dígitos exibido na tela para finalizar a entrega:`);

    if (!codigoDigitado) return;

    if (codigoDigitado.trim() === pedido.codigoConfirmacao.toString()) {
      const pedidoDocRef = doc(this.firestore, 'pedidos', pedido.id);

      // Salva definitivo como entregue
      updateDoc(pedidoDocRef, {
        status: 'entregue',
        horarioFinalizacao: new Date().toISOString()
      }).then(() => {
        alert('🎉 Excelente! Entrega concluída com sucesso.');
      }).catch(err => console.error('Erro ao finalizar entrega:', err));
    } else {
      alert('❌ Código Incorreto! A entrega não foi finalizada. Confirme com o cliente.');
    }
  }
}
