import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { PedidoService } from '../services/pedido';
import { DashboardService } from '../services/dashboard';
import { mensagemDeErro } from '../services/api';

@Component({
  selector: 'app-entregadores-operacional',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entregadores.html',
  styleUrls: ['./entregadores.css']
})
export class EntregadoresOperacionalComponent implements OnInit, OnDestroy {
  public router = inject(Router);
  private pedidoService = inject(PedidoService);
  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  pedidosDisponiveis: any[] = [];
  meusPedidosAceitos: any[] = [];

  // Controla se o expediente acabou para os motoboys
  lojaAberta: boolean = true;
  expedienteEncerrado: boolean = false;

  private subPedidos?: Subscription;
  private subStatus?: Subscription;

  ngOnInit(): void {
    this.ouvirStatusLoja();
    this.ouvirPedidos();
  }

  ngOnDestroy(): void {
    this.subPedidos?.unsubscribe();
    this.subStatus?.unsubscribe();
  }

  ouvirStatusLoja(): void {
    this.subStatus = this.dashboardService.getRestauranteStatusRealtime().subscribe(aberto => {
      this.lojaAberta = aberto ?? true;
      this.verificarFimExpediente();
    });
  }

  verificarFimExpediente(): void {
    const semEntregasPendentes = this.pedidosDisponiveis.length === 0 && this.meusPedidosAceitos.length === 0;
    this.expedienteEncerrado = !this.lojaAberta && semEntregasPendentes;
    this.cdr.detectChanges();
  }

  ouvirPedidos(): void {
    this.subPedidos?.unsubscribe();

    this.subPedidos = this.pedidoService.observarPedidos().subscribe({
      next: (todosPedidos) => {
        const ehDelivery = (p: any) => {
          const tipo = (p.tipoPedido || p.tipoEntrega || '').toLowerCase();
          return tipo === 'entrega' || tipo === 'delivery';
        };

        // Prontos para coleta e ainda sem entregador
        this.pedidosDisponiveis = (todosPedidos || []).filter(p => {
          const status = (p.status || '').toLowerCase();
          return ehDelivery(p) && !p.entregadorNome && (status === 'aguardando coleta' || status === 'pronto');
        });

        // Entregas que já estão em andamento
        this.meusPedidosAceitos = (todosPedidos || []).filter(p => {
          const status = (p.status || '').toLowerCase();
          return ehDelivery(p) && (status === 'em entrega' || status === 'em_rota');
        });

        this.verificarFimExpediente();
      },
      error: (err) => console.error('Erro ao buscar pedidos para entrega:', err)
    });
  }

  async aceitarPedido(pedido: any): Promise<void> {
    const nomeEntregador = prompt('Por favor, insira o seu nome para assumir esta entrega:');

    if (!nomeEntregador || nomeEntregador.trim() === '') {
      alert('Ação cancelada! É obrigatório colocar seu nome.');
      return;
    }

    try {
      await this.pedidoService.aceitarEntrega(pedido.id, nomeEntregador.trim());
      alert(`Sucesso! Pedido associado a você. Vá para a aba "Entregas".`);
      this.ouvirPedidos();
    } catch (err) {
      alert(mensagemDeErro(err, 'Erro ao aceitar pedido.'));
    }
  }

  async finalizarEntrega(pedido: any): Promise<void> {
    const codigoDigitado = prompt(`Digite o Código de Confirmação para finalizar a entrega:`);
    if (!codigoDigitado) return;

    try {
      // O back-end confere o código e soma o valor ao faturamento do dia
      await this.pedidoService.finalizarEntrega(pedido.id, codigoDigitado.trim());
      alert('🎉 Excelente! Entrega concluída com sucesso.');
      this.ouvirPedidos();
    } catch (err) {
      alert(mensagemDeErro(err, '❌ Código Incorreto! A entrega não foi finalizada.'));
    }
  }
}
