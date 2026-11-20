import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, addDoc, doc, getDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-cliente-carrinho',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carrinho.html',
  styleUrls: ['./carrinho.css']
})
export class CarrinhoClienteComponent implements OnInit {
  private firestore: Firestore = inject(Firestore);

  tipoEntrega: string = 'Entrega';
  formaPagamento: string = 'Pix';
  nomeCliente: string = '';
  itensCarrinho: any[] = [];
  carregandoCep: boolean = false;

  formEndereco = {
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    cep: ''
  };

  ngOnInit(): void {
    this.carregarItensDoCardapio();
  }

  carregarItensDoCardapio(): void {
    const dadosMemoria = localStorage.getItem('carrinho_restaurante');
    if (dadosMemoria) {
      this.itensCarrinho = JSON.parse(dadosMemoria);
    }
  }

  buscarCep(): void {
    const cepLimpo = this.formEndereco.cep.replace(/\D/g, '');
    if (cepLimpo.length === 8) {
      this.carregandoCep = true;
      fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
        .then(res => res.json())
        .then(dados => {
          this.carregandoCep = false;
          if (!dados.erro) {
            this.formEndereco.rua = dados.logradouro;
            this.formEndereco.bairro = dados.bairro;
            this.formEndereco.cidade = dados.localidade;
            this.formEndereco.estado = dados.uf;
          } else {
            alert('CEP não localizado.');
          }
        })
        .catch(() => {
          this.carregandoCep = false;
          alert('Erro ao buscar o CEP.');
        });
    }
  }

  alterarTipoEntrega(tipo: string): void {
    this.tipoEntrega = tipo;
  }

  selecionarFormaPagamento(forma: string): void {
    this.formaPagamento = forma;
  }

  calcularTotalCarrinho(): number {
    return this.itensCarrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
  }

  limparCarrinhoCompleto(): void {
    this.itensCarrinho = [];
    localStorage.removeItem('carrinho_restaurante');
  }

  copiarChavePix(): void {
    const chaveChaveada = '00020101021126360014br.gov.bcb.pix0114+55119999999995204000053039865405' + this.calcularTotalCarrinho().toFixed(2);
    navigator.clipboard.writeText(chaveChaveada);
    alert('Código Pix Copia e Cola copiado com sucesso! 📱');
  }

  async enviarPedidoAoFirestore() {
    if (this.itensCarrinho.length === 0) return;

    if (!this.nomeCliente || this.nomeCliente.trim() === '') {
      alert('Por favor, digite seu Nome para identificação do pedido!');
      return;
    }

    if (this.tipoEntrega === 'Entrega' && (!this.formEndereco.rua || !this.formEndereco.numero)) {
      alert('Preencha os dados de endereço obrigatórios.');
      return;
    }

    try {
      const payloadPedido = {
        clienteId: 'anonimo',
        numeroPedido: Math.floor(10000 + Math.random() * 90000).toString(),
        codigoEntrega: Math.floor(100000 + Math.random() * 900000).toString(),
        dataHora: new Date().toLocaleString('pt-BR'),
        status: 'Recebido',
        tipoPedido: this.tipoEntrega, // Vinculado direto para as etapas do painel
        formaPagamento: this.formaPagamento,
        pago: 'pago',
        total: this.calcularTotalCarrinho(),
        itens: this.itensCarrinho,
        nomeCompleto: this.nomeCliente,
        rua: this.tipoEntrega === 'Entrega' ? this.formEndereco.rua : '',
        numero: this.tipoEntrega === 'Entrega' ? this.formEndereco.numero : '',
        bairro: this.tipoEntrega === 'Entrega' ? this.formEndereco.bairro : '',
        cidade: this.tipoEntrega === 'Entrega' ? this.formEndereco.cidade : '',
        estado: this.tipoEntrega === 'Entrega' ? this.formEndereco.estado : '',
        cep: this.tipoEntrega === 'Entrega' ? this.formEndereco.cep : ''
      };

      await addDoc(collection(this.firestore, 'pedidos'), payloadPedido);
      alert('Pedido enviado com sucesso para a cozinha! 🎉');

      // ALTERADO: Não faz mais navigation. Apenas limpa a tela mantendo o cliente aqui.
      this.limparCarrinhoCompleto();
      this.nomeCliente = '';

    } catch (error) {
      alert('Erro interno ao salvar pedido.');
    }
  }
}
