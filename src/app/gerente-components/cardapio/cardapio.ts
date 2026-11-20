import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardapioService } from '../../services/cardapio';
import { EstoqueService } from '../../services/estoque';
import { Subscription } from 'rxjs';
import { mensagemDeErro } from '../../services/api';

@Component({
  selector: 'app-cardapio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cardapio.html',
  styleUrls: ['./cardapio.css']
})
export class CardapioComponent implements OnInit, OnDestroy {
  private cardapioService = inject(CardapioService);
  private estoqueService = inject(EstoqueService);
  private cdr = inject(ChangeDetectorRef);

  listaPratos: any[] = [];
  opcoesIngredientes: any[] = [];

  private subCardapio!: Subscription;
  private subEstoque!: Subscription;

  exibindoFormulario: boolean = false;
  modoEdicao: boolean = false;

  pratoEmEdicao: any = {
    id: null,
    nome: '',
    descricao: '',
    imagem: 'assets/',
    custo: 0,
    preco: 0,
    margem: '0%',
    ingredientes: []
  };

  // Listagem de arquivos físicos na sua pasta de assets para o autocomplete
  imagensAssets: string[] = [
    'assets/Batata Frita Pequena.jpg',
    'assets/BatataChedareBacon.jpg',
    'assets/ComboBbq.jpg',
    'assets/ComboCbHaus.jpg',
    'assets/ComboCheese.jpg',
    'assets/ComboChicken.jpg',
    'assets/ComboHappy.jpg',
    'assets/ComboMegaDuplo.jpg',
    'assets/ComboSalad.jpg',
    'assets/Tiras De Frango.jpg'
  ];

  ngOnInit() {
    this.subCardapio = this.cardapioService.getPratos().subscribe({
      next: (dados) => {
        this.listaPratos = dados || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao ler cardápio:', err)
    });

    this.subEstoque = this.estoqueService.getInsumos().subscribe({
      next: (dados) => {
        this.opcoesIngredientes = dados || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao ler estoque:', err)
    });
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.exibindoFormulario = true;
    this.pratoEmEdicao = {
      id: null,
      nome: '',
      descricao: '',
      imagem: 'assets/',
      custo: 0,
      preco: 0,
      margem: '0%',
      ingredientes: []
    };
    this.cdr.detectChanges();
  }

  abrirFormularioEdicao(item: any) {
    this.modoEdicao = true;
    this.exibindoFormulario = true;
    this.pratoEmEdicao = {
      id: item.id,
      nome: item.nome || '',
      descricao: item.descricao || '',
      imagem: item.imagem || 'assets/',
      preco: item.preco || 0,
      custo: item.custo || 0,
      margem: item.margem || '0%',
      ingredientes: item.ingredientes ? [...item.ingredientes] : []
    };
    this.recalcularFinancasEdicao();
  }

  cancelar() {
    this.exibindoFormulario = false;
    this.pratoEmEdicao = {
      id: null,
      nome: '',
      descricao: '',
      imagem: 'assets/',
      custo: 0,
      preco: 0,
      margem: '0%',
      ingredientes: []
    };
    this.cdr.detectChanges();
  }

  adicionarIngredienteAoPrato() {
    this.pratoEmEdicao.ingredientes.push({
      nome: '',
      quantidade: 0
    });
    this.cdr.detectChanges();
  }

  removerIngredienteDoPrato(index: number) {
    this.pratoEmEdicao.ingredientes.splice(index, 1);
    this.recalcularFinancasEdicao();
  }

  recalcularFinancasEdicao() {
    let custoTotal = 0;

    if (this.pratoEmEdicao.ingredientes && this.pratoEmEdicao.ingredientes.length > 0) {
      this.pratoEmEdicao.ingredientes.forEach((ing: any) => {
        const insumoCorrespondente = this.opcoesIngredientes.find(i => i.nome === ing.nome);
        if (insumoCorrespondente) {
          const valorKilo = insumoCorrespondente.custoPorKg || insumoCorrespondente.precoPorKg || insumoCorrespondente.precoCusto || insumoCorrespondente.custo || 0;
          const quantidadeEmKg = (ing.quantidade || 0) / 1000;
          custoTotal += (valorKilo * quantidadeEmKg);
        }
      });
    }

    this.pratoEmEdicao.custo = Number(custoTotal.toFixed(2));

    const preco = this.pratoEmEdicao.preco || 0;
    if (preco > 0 && this.pratoEmEdicao.custo > 0) {
      const margemCalculada = ((preco - this.pratoEmEdicao.custo) / preco) * 100;
      this.pratoEmEdicao.margem = margemCalculada.toFixed(0) + '%';
    } else if (preco > 0 && this.pratoEmEdicao.custo === 0) {
      this.pratoEmEdicao.margem = '100%';
    } else {
      this.pratoEmEdicao.margem = '0%';
    }

    this.cdr.detectChanges();
  }

  // Função mapeadora inteligente que resolve o bug das imagens repetidas no dono
  obterCaminhoImagem(caminho: string, nomeProduto?: string): string {
    const nome = nomeProduto ? nomeProduto.trim().toLowerCase() : '';

    // Mapeamento baseado nos nomes que você inseriu na aplicação
    if (nome.includes('batata frita mccain') || nome === 'ds') {
      return '/assets/Batata Frita Pequena.jpg';
    }
    if (nome.includes('frango combinado') || nome.includes('combo chicken') || nome === 'frd') {
      return '/assets/ComboChicken.jpg';
    }
    if (nome.includes('tirinhas de frango') || nome.includes('panko')) {
      return '/assets/Tiras De Frango.jpg';
    }
    if (nome.includes('salada mista') || nome.includes('salad')) {
      return '/assets/ComboSalad.jpg';
    }
    if (nome.includes('churrasco combinado') || nome.includes('bbq')) {
      return '/assets/ComboBbq.jpg';
    }
    if (nome.includes('haus') || nome.includes('cb haus')) {
      return '/assets/ComboCbHaus.jpg';
    }
    if (nome.includes('cheese')) {
      return '/assets/ComboCheese.jpg';
    }
    if (nome.includes('happy')) {
      return '/assets/ComboHappy.jpg';
    }
    if (nome.includes('mega duplo')) {
      return '/assets/ComboMegaDuplo.jpg';
    }
    if (nome.includes('cheddar') || nome.includes('bacon')) {
      return '/assets/BatataChedareBacon.jpg';
    }

    // Tratamento secundário caso você digite manualmente no banco
    if (caminho && caminho.trim() !== '' && caminho !== 'assets/') {
      if (caminho.startsWith('/')) return caminho;
      if (caminho.startsWith('assets/')) return '/' + caminho;
      return '/assets/' + caminho;
    }

    // Retorno padrão de segurança
    return '/assets/ComboBbq.jpg';
  }

  salvarPrato() {
    if (!this.pratoEmEdicao.nome || this.pratoEmEdicao.nome.trim() === '') {
      alert('Erro: Não é permitido adicionar ou salvar um produto sem nome!');
      return;
    }

    if (!this.pratoEmEdicao.descricao || this.pratoEmEdicao.descricao.trim() === '') {
      alert('Erro: Preencha a descrição do prato para o cliente antes de salvar!');
      return;
    }

    if (!this.pratoEmEdicao.imagem || this.pratoEmEdicao.imagem === 'assets/' || this.pratoEmEdicao.imagem.trim() === '') {
      alert('Erro: Você deve selecionar ou digitar uma imagem válida da pasta assets!');
      return;
    }

    if (!this.pratoEmEdicao.preco || Number(this.pratoEmEdicao.preco) <= 0) {
      alert('Erro: O preço do produto deve ser maior que R$ 0,00!');
      return;
    }

    let imagemValidada = this.pratoEmEdicao.imagem.trim();
    if (imagemValidada === 'assets/') {
      imagemValidada = 'assets/ComboBbq.jpg';
    }

    const dadosParaSalvar = {
      nome: this.pratoEmEdicao.nome.trim(),
      descricao: this.pratoEmEdicao.descricao.trim(),
      imagem: imagemValidada,
      preco: Number(this.pratoEmEdicao.preco) || 0,
      custo: Number(this.pratoEmEdicao.custo) || 0,
      margem: this.pratoEmEdicao.margem || '0%',
      ingredientes: this.pratoEmEdicao.ingredientes || []
    };

    if (this.modoEdicao && this.pratoEmEdicao.id) {
      this.cardapioService.atualizarPrato(this.pratoEmEdicao.id, dadosParaSalvar)
        .then(() => {
          alert('Prato atualizado com sucesso no cardápio!');
          this.cancelar();
        })
        .catch(err => alert(mensagemDeErro(err, 'Erro ao atualizar prato.')));
    } else {
      this.cardapioService.adicionarPrato(dadosParaSalvar)
        .then(() => {
          alert('Prato cadastrado com sucesso no cardápio!');
          this.cancelar();
        })
        .catch(err => alert(mensagemDeErro(err, 'Erro ao adicionar prato.')));
    }
  }

  deletarPrato(id: string) {
    if (confirm('Deseja realmente excluir este prato do cardápio?')) {
      this.cardapioService.deletarPrato(id)
        .catch(err => alert(mensagemDeErro(err, 'Erro ao excluir prato.')));
    }
  }

  ngOnDestroy() {
    if (this.subCardapio) this.subCardapio.unsubscribe();
    if (this.subEstoque) this.subEstoque.unsubscribe();
  }
}
