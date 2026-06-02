import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Firestore, collection, addDoc } from '@angular/fire/firestore';
import { CarrinhoService } from '../../services/carrinho';

@Component({
  selector: 'app-cliente-carrinho',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrinho.html',
  styles: []
})
export class CarrinhoClienteComponent implements OnInit {

  itensCarrinho: any[] = [];
  valorTotal: number = 0;

  constructor(
    private carrinhoService: CarrinhoService,
    private firestore: Firestore,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.atualizarDadosDoCarrinho();
  }

  atualizarDadosDoCarrinho(): void {
    this.itensCarrinho = this.carrinhoService.getItens();
    this.valorTotal = this.carrinhoService.obterTotal();
    this.cdr.detectChanges();
  }

  removerItem(itemId: string): void {
    // Busca o índice do item no carrinho
    const index = this.itensCarrinho.findIndex(i => i.id === itemId);
    if (index !== -1) {
      if (this.itensCarrinho[index].quantidade > 1) {
        this.itensCarrinho[index].quantidade -= 1;
      } else {
        this.itensCarrinho.splice(index, 1);
      }
    }
    this.atualizarDadosDoCarrinho();
  }

  enviarPedidoAoFirestore(): void {
    if (this.itensCarrinho.length === 0) {
      alert('Seu carrinho está vazio!');
      return;
    }

    const pedidosRef = collection(this.firestore, 'pedidos');

    // Monta o objeto do pedido exatamente como a Cozinha e os Entregadores esperam ler
    const novoPedido = {
      cliente: 'Cliente Mesa 04', // Aqui futuramente pode ser o nome do cliente logado
      endereco: 'Consumo no Local', // Ou o endereço digitado por ele
      status: 'aguardando', // Status inicial obrigatório para entrar na fila da cozinha
      dataHora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      total: this.valorTotal,
      itens: this.itensCarrinho // Array contendo: nome, quantidade, preco
    };

    // Salva o documento no Firestore
    addDoc(pedidosRef, novoPedido)
      .then(() => {
        alert('Pedido enviado com sucesso para a Cozinha! 👨‍🍳🔥');
        this.carrinhoService.limparCarrinho(); // Zera o carrinho na memória do app
        this.itensCarrinho = [];
        this.valorTotal = 0;
        this.router.navigate(['/cliente/cardapio']); // Redireciona o cliente de volta
      })
      .catch((err) => {
        console.error('Erro ao enviar pedido para o Firestore:', err);
        alert('Houve um erro ao processar o seu pedido.');
      });
  }
}
