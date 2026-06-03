import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-cliente-pedidos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pedidos.html',
  styles: []
})
export class PedidosClienteComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  pedidos: any[] = [];
  private unsubPedidos: any;

  ngOnInit(): void {
    this.ouvirPedidosNoFirestore();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
  }

  // FUNÇÃO DE AUXÍLIO: Calcula a largura exata da barra eliminando erros de digitação
  calcularProgresso(status: string): string {
    if (!status) return '0%';
    const s = status.toLowerCase().trim();

    if (s.includes('recebido')) return '0%';
    if (s.includes('prepara') || s.includes('cozinha')) return '38%';
    if (s.includes('pronto') || s.includes('balcao') || s.includes('rota') || s.includes('saiu')) return '75%';
    if (s.includes('entregue') || s.includes('finalizado') || s.includes('concluido')) return '100%';

    return '0%';
  }

  ouvirPedidosNoFirestore(): void {
    try {
      const pedidosRef = collection(this.firestore, 'pedidos');

      this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
        const listaPedidos: any[] = [];

        snapshot.forEach(docSnap => {
          if (docSnap.exists()) {
            const dados = docSnap.data() as Record<string, any>;

            let itensTratados: any[] = [];
            const itensBrutos = dados['itens'] || dados['produtos'] || [];
            if (Array.isArray(itensBrutos)) {
              itensTratados = itensBrutos.map(item => ({
                quantidade: item['quantidade'] || item['qtd'] || 1,
                nome: item['nome'] || item['produto'] || 'Prato',
                preco: item['preco'] || item['valor'] || 0
              }));
            }

            // Mapeamento completo do formulário de endereço
            const rua = dados['rua'] || '';
            const numero = dados['numero'] || '';
            const complemento = dados['complemento'] ? `, ${dados['complemento']}` : '';
            const bairro = dados['bairro'] ? ` - ${dados['bairro']}` : '';
            const cidade = dados['cidade'] || '';
            const estado = dados['estado'] || '';
            const cep = dados['cep'] ? ` (CEP: ${dados['cep']})` : '';

            let enderecoCompleto = dados['endereco'] || '';
            if (rua && !enderecoCompleto) {
              enderecoCompleto = `${rua}, ${numero}${complemento}${bairro} - ${cidade}/${estado}${cep}`;
            }

            // Mapeamento das 3 Opções de Recebimento
            let tipoEntregaNormalizado = dados['tipoEntrega'] || 'Entrega';
            const tipoLower = tipoEntregaNormalizado.toLowerCase();
            if (tipoLower.includes('local') && !tipoLower.includes('retira')) {
              tipoEntregaNormalizado = 'Comer no Local';
            } else if (tipoLower.includes('retira')) {
              tipoEntregaNormalizado = 'Retirada no Local';
            } else {
              tipoEntregaNormalizado = 'Entrega';
            }

            listaPedidos.push({
              id: docSnap.id,
              numeroPedido: dados['numeroPedido'] || docSnap.id.substring(0, 5).toUpperCase(),
              dataHora: dados['dataHora'] || '02/06/2026, 15:04',
              status: dados['status'] || 'Recebido',
              tipoEntrega: tipoEntregaNormalizado,
              nomeCliente: dados['nomeCompleto'] || dados['nome'] || '',
              endereco: enderecoCompleto || 'Endereço não preenchido',
              total: dados['total'] || dados['valorTotal'] || 0,
              itens: itensTratados
            });
          }
        });

        this.pedidos = listaPedidos;
        this.cdr.detectChanges();
      }, (error) => console.error('Erro Firestore:', error));
    } catch (err) {
      console.error('Erro de Inicialização:', err);
    }
  }
}
