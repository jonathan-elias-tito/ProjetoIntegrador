import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { Firestore, collection, onSnapshot, doc, updateDoc } from '@angular/fire/firestore';
import { filter } from 'rxjs/operators';
import { FaturamentoService } from '../services/faturamento';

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
  private faturamentoService = inject(FaturamentoService);

  pedidosDisponiveis: any[] = [];
  meusPedidosAceitos: any[] = [];

  // Controla se o expediente acabou para os motoboys
  lojaAberta: boolean = true;
  expedienteEncerrado: boolean = false;

  private unsubPedidos: any;
  private unsubStatus: any;
  private subRouter: any;

  ngOnInit(): void {
    this.ouvirStatusLoja();
    this.ouvirPedidosNoFirestore();

    this.subRouter = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.ouvirPedidosNoFirestore();
    });
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
    if (this.unsubStatus) this.unsubStatus();
    if (this.subRouter) this.subRouter.unsubscribe();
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
    const semEntregasPendentes = this.pedidosDisponiveis.length === 0 && this.meusPedidosAceitos.length === 0;
    this.expedienteEncerrado = !this.lojaAberta && semEntregasPendentes;
    this.cdr.detectChanges();
  }

  ouvirPedidosNoFirestore(): void {
    if (this.unsubPedidos) this.unsubPedidos();

    console.log('🚀 A função ouvirPedidosNoFirestore foi chamada com sucesso!');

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

      console.log('📌 Banco de dados atual lido pelos entregadores:', todosPedidos);

      // 🚀 CORREÇÃO CRÍTICA: Filtra para garantir que apenas pedidos do tipo 'entrega' ou 'delivery' apareçam para os motoboys
      this.pedidosDisponiveis = todosPedidos.filter(p => {
        const tipo = (p.tipoPedido || p.tipoEntrega || '').toLowerCase();
        const ehDelivery = tipo === 'entrega' || tipo === 'delivery';
        return ehDelivery && !p.entregadorNome;
      });

      // Mantém as entregas que já estão em andamento com o motoboy
      this.meusPedidosAceitos = todosPedidos.filter(p => {
        const tipo = (p.tipoPedido || p.tipoEntrega || '').toLowerCase();
        const ehDelivery = tipo === 'entrega' || tipo === 'delivery';
        return ehDelivery && (p.status === 'Em entrega' || p.status === 'em_rota');
      });

      this.verificarFimExpediente();
    }, (err) => {
      console.error('❌ Erro crítico de conexão com o Firestore:', err);
    });
  }

  aceitarPedido(pedido: any): void {
    const nomeEntregador = prompt('Por favor, insira o seu nome para assumir esta entrega:');

    if (!nomeEntregador || nomeEntregador.trim() === '') {
      alert('Ação cancelada! É obrigatório colocar seu nome.');
      return;
    }

    const pedidoDocRef = doc(this.firestore, 'pedidos', pedido.id);

    updateDoc(pedidoDocRef, {
      status: 'Em entrega',
      entregadorNome: nomeEntregador.trim(),
      codigoConfirmacao: pedido.codigoConfirmacao
    }).then(() => {
      alert(`Sucesso! Pedido associado a você. Vá para a aba "Entregas".`);
    }).catch(err => console.error('Erro ao aceitar pedido:', err));
  }

  finalizarEntrega(pedido: any): void {
    const codigoDigitado = prompt(`Digite o Código de Confirmação para finalizar a entrega:`);

    if (!codigoDigitado) return;

    if (codigoDigitado.trim() === pedido.codigoConfirmacao.toString()) {
      const pedidoDocRef = doc(this.firestore, 'pedidos', pedido.id);

      updateDoc(pedidoDocRef, {
        status: 'entregue',
        horarioFinalizacao: new Date().toISOString()
      }).then(async () => {
        const valorDoPedido = pedido.total || pedido.preco || 0;
        await this.faturamentoService.somarAoFaturamentoDiario(valorDoPedido);

        alert('🎉 Excelente! Entrega concluída com sucesso.');
      }).catch(err => console.error('Erro ao finalizar entrega:', err));
    } else {
      alert('❌ Código Incorreto! A entrega não foi finalizada.');
    }
  }
}
