import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, addDoc, doc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-cliente-carrinho',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carrinho.html',
  styleUrls: ['./carrinho.css']
})
export class CarrinhoClienteComponent implements OnInit {
  private firestore: Firestore = inject(Firestore);
  private router: Router = inject(Router);
  private authService: AuthService = inject(AuthService);

  tipoEntrega: string = 'Entrega';
  formaPagamento: string = 'Pix';
  nomeCliente: string = '';
  itensCarrinho: any[] = [];

  formEndereco = {
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: 'Cidade Exemplo',
    estado: 'SP',
    cep: ''
  };

  ngOnInit(): void {
    this.carregarItensDoCardapio();
    this.carregarDadosDoUsuarioLogado();
  }

  carregarItensDoCardapio(): void {
    const dadosMemoria = localStorage.getItem('carrinho_restaurante');
    if (dadosMemoria) {
      this.itensCarrinho = JSON.parse(dadosMemoria);
    }
  }

  async carregarDadosDoUsuarioLogado() {
    // Se o cliente por acaso tiver feito login, puxamos o nome dele automaticamente
    const uid = this.authService.getUID();
    if (uid) {
      const perfil = await this.authService.getPerfil(uid);
      if (perfil) {
        this.nomeCliente = perfil['nomeCompleto'] || perfil['nome'] || '';
      }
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

  async enviarPedidoAoFirestore() {
    try {
      const statusRef = doc(this.firestore, 'configuracao', 'statusRestaurante');
      const statusSnap = await getDoc(statusRef);

      if (statusSnap.exists() && statusSnap.data()['aberto'] === false) {
        alert('Atenção! O restaurante fechou o expediente e não está mais aceitando pedidos hoje.');
        return;
      }
    } catch (error) {
      console.error('Erro ao verificar status de fechamento:', error);
      alert('Erro de conexão ao verificar se o restaurante está aberto.');
      return;
    }

    if (this.itensCarrinho.length === 0) {
      alert('Seu carrinho está vazio! Adicione itens no cardápio.');
      return;
    }

    // OBRIGATÓRIO: Apenas o nome na tela do carrinho para a cozinha saber de quem é o pedido
    if (!this.nomeCliente || this.nomeCliente.trim() === '') {
      alert('Por favor, digite seu Nome para identificação do pedido!');
      return;
    }

    if (this.tipoEntrega === 'Entrega') {
      if (!this.formEndereco.rua || !this.formEndereco.numero || !this.formEndereco.bairro) {
        alert('Por favor, preencha os campos obrigatórios do endereço de entrega!');
        return;
      }
    }

    // Pega o UID caso exista, senão define como 'anonimo' para não quebrar o banco
    const uidUsuarioLogado = this.authService.getUID() || 'anonimo';

    try {
      const payloadPedido = {
        clienteId: uidUsuarioLogado,
        numeroPedido: Math.floor(10000 + Math.random() * 90000).toString(),
        codigoEntrega: Math.floor(1000000 + Math.random() * 9000000).toString(),
        dataHora: new Date().toLocaleString('pt-BR'),
        status: 'Recebido',
        tipoPedido: this.tipoEntrega,
        tipoEntrega: this.tipoEntrega,
        formaPagamento: this.formaPagamento,
        total: this.calcularTotalCarrinho(),
        itens: this.itensCarrinho,
        nomeCompleto: this.nomeCliente,

        rua: this.tipoEntrega === 'Entrega' ? this.formEndereco.rua : '',
        numero: this.tipoEntrega === 'Entrega' ? this.formEndereco.numero : '',
        complemento: this.tipoEntrega === 'Entrega' ? this.formEndereco.complemento : '',
        bairro: this.tipoEntrega === 'Entrega' ? this.formEndereco.bairro : '',
        cidade: this.tipoEntrega === 'Entrega' ? this.formEndereco.cidade : '',
        estado: this.tipoEntrega === 'Entrega' ? this.formEndereco.estado : '',
        cep: this.tipoEntrega === 'Entrega' ? this.formEndereco.cep : ''
      };

      const pedidosRef = collection(this.firestore, 'pedidos');
      await addDoc(pedidosRef, payloadPedido);

      alert('Pedido enviado com sucesso para a cozinha! 🎉');

      this.router.navigate(['/cliente/pedidos']).then(() => {
        this.limparCarrinhoCompleto();
      });

    } catch (error) {
      console.error('Erro ao gravar pedido:', error);
      alert('Erro interno ao salvar o pedido.');
    }
  }
}
