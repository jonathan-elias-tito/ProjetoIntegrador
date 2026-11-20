import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../services/pedido';
import { mensagemDeErro } from '../../services/api';

@Component({
  selector: 'app-cliente-carrinho',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carrinho.html',
  styleUrls: ['./carrinho.css']
})
export class CarrinhoClienteComponent implements OnInit {
  private pedidoService = inject(PedidoService);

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
      // Número do pedido, código de entrega, data e status são gerados pelo back-end
      const payloadPedido = {
        tipoPedido: this.tipoEntrega,
        tipoEntrega: this.tipoEntrega,
        formaPagamento: this.formaPagamento,
        pago: 'pago',
        itens: this.itensCarrinho.map(item => ({
          nome: item.nome,
          quantidade: item.quantidade,
          preco: item.preco
        })),
        nomeCompleto: this.nomeCliente.trim(),
        rua: this.tipoEntrega === 'Entrega' ? this.formEndereco.rua : '',
        numero: this.tipoEntrega === 'Entrega' ? this.formEndereco.numero : '',
        complemento: this.tipoEntrega === 'Entrega' ? this.formEndereco.complemento : '',
        bairro: this.tipoEntrega === 'Entrega' ? this.formEndereco.bairro : '',
        cidade: this.tipoEntrega === 'Entrega' ? this.formEndereco.cidade : '',
        estado: this.tipoEntrega === 'Entrega' ? this.formEndereco.estado : '',
        cep: this.tipoEntrega === 'Entrega' ? this.formEndereco.cep : ''
      };

      const criado = await this.pedidoService.criarPedido(payloadPedido);

      // Guarda o id para a tela "Meus pedidos" mostrar só os pedidos deste navegador
      const meus = JSON.parse(localStorage.getItem('meus_pedidos') || '[]');
      meus.push(criado.id);
      localStorage.setItem('meus_pedidos', JSON.stringify(meus));
      alert(`Pedido #${criado.numeroPedido} enviado com sucesso para a cozinha! 🎉`);

      // Não faz navigation. Apenas limpa a tela mantendo o cliente aqui.
      this.limparCarrinhoCompleto();
      this.nomeCliente = '';

    } catch (error) {
      alert(mensagemDeErro(error, 'Erro interno ao salvar pedido.'));
    }
  }
}
