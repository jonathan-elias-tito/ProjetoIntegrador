import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { PedidoService } from '../services/pedido';
import { DashboardService } from '../services/dashboard';
import { mensagemDeErro } from '../services/api';

@Component({
  selector: 'app-cozinha',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html',
  styleUrl: './cozinha.css'
})
export class CozinhaComponent implements OnInit, OnDestroy {
  private pedidoService = inject(PedidoService);
  private dashboardService = inject(DashboardService);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);
  private router: Router = inject(Router);

  pedidosRecebidos: any[] = [];
  pedidosPreparando: any[] = [];
  pedidosProntos: any[] = [];

  lojaAberta: boolean = true;
  expedienteEncerrado: boolean = false;

  private subPedidos?: Subscription;
  private subStatus?: Subscription;

  ngOnInit(): void {
    this.ouvirStatusLoja();
    this.ouvirPedidosCozinha();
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
    const semPedidos = this.pedidosRecebidos.length === 0 &&
                        this.pedidosPreparando.length === 0 &&
                        this.pedidosProntos.length === 0;

    this.expedienteEncerrado = !this.lojaAberta && semPedidos;
    this.cdr.detectChanges();
  }

  ouvirPedidosCozinha(): void {
    this.subPedidos = this.pedidoService.observarPedidos().subscribe({
      next: (lista) => {
        const recebidos: any[] = [];
        const preparando: any[] = [];
        const prontos: any[] = [];

        // Mais antigos primeiro (fila de preparo)
        [...(lista || [])].reverse().forEach(dados => {
          const pedido = {
            id: dados.id,
            numeroPedido: dados.numeroPedido || '00000',
            dataHora: dados.dataHora || '',
            status: dados.status || 'Recebido',
            tipoEntrega: dados.tipoEntrega || 'Entrega',
            nomeCliente: dados.nomeCompleto || 'Cliente Sem Nome',
            rua: dados.rua || '',
            numero: dados.numero || '',
            bairro: dados.bairro || '',
            itens: dados.itens || [],
            total: dados.total || 0
          };

          const statusLimpo = pedido.status.toLowerCase().trim();

          if (statusLimpo === 'recebido') {
            recebidos.push(pedido);
          } else if (statusLimpo === 'preparando') {
            preparando.push(pedido);
          } else if (statusLimpo === 'pronto') {
            prontos.push(pedido);
          }
        });

        this.pedidosRecebidos = recebidos;
        this.pedidosPreparando = preparando;
        this.pedidosProntos = prontos;

        this.verificarFimExpediente();
      },
      error: (err) => console.error('Erro ao buscar pedidos da cozinha:', err)
    });
  }

  logout(): void {
    this.router.navigate(['/']);
  }

  private async mudarStatus(pedidoId: number, status: string) {
    try {
      await this.pedidoService.atualizarStatus(pedidoId, status);
      this.ouvirPedidosCozinhaAgora();
    } catch (err) {
      alert(mensagemDeErro(err));
    }
  }

  /** Recarrega na hora, sem esperar o próximo ciclo de atualização. */
  private ouvirPedidosCozinhaAgora(): void {
    this.subPedidos?.unsubscribe();
    this.ouvirPedidosCozinha();
  }

  comecarPreparar(pedidoId: number) {
    return this.mudarStatus(pedidoId, 'Preparando');
  }

  finalizarPreparo(pedidoId: number) {
    return this.mudarStatus(pedidoId, 'Pronto');
  }

  /** Salão / Retirada: o back-end soma o valor ao faturamento do dia. */
  despacharParaSalao(pedidoId: number) {
    return this.mudarStatus(pedidoId, 'Finalizado');
  }

  entregarParaMotoboy(pedidoId: number) {
    return this.mudarStatus(pedidoId, 'Aguardando Coleta');
  }
}
