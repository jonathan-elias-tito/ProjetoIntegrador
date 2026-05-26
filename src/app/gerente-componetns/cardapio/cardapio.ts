import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService } from '../../services/estoque'; // Import ajustado para o seu arquivo real

interface Ingrediente {
  nome: string;
  quantidade: number;
}

interface Prato {
  id: number;
  nome: string;
  custo: number;
  preco: number;
  margem: number;
  disponiveis: number;
  ingredientes: Ingrediente[];
}

@Component({
  selector: 'app-cardapio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cardapio.html',
  styleUrls: [] // Se usar estilos externos, adicione aqui
})
export class CardapioComponent implements OnInit {
  listaPratos: Prato[] = [
    {
      id: 1,
      nome: 'Filé Mignon Grelhado',
      custo: 25.00,
      preco: 65.00,
      margem: 160,
      disponiveis: 16,
      ingredientes: [
        { nome: 'Carne Bovina', quantidade: 0.3 },
        { nome: 'Tomate', quantidade: 0.1 },
        { nome: 'Cebola', quantidade: 0.05 }
      ]
    }
  ];

  exibindoFormulario = false;
  modoEdicao = false;
  pratoEmEdicao: any = {};

  // Array dinâmico que vai receber os ingredientes do estoque
  opcoesIngredientes: any[] = [];

  constructor(private estoqueService: EstoqueService) {}

  ngOnInit() {
    this.opcoesIngredientes = this.estoqueService.getDadosInsumos();
  }

  deletarPrato(id: number) {
    if(confirm("Tem certeza que deseja deletar este prato?")) {
      this.listaPratos = this.listaPratos.filter(p => p.id !== id);
    }
  }

  abrirFormularioNovo() {
    // Atualiza a lista caso novos insumos tenham sido criados na outra tela
    this.opcoesIngredientes = this.estoqueService.getDadosInsumos();
    this.modoEdicao = false;
    this.pratoEmEdicao = {
      id: Math.floor(Math.random() * 10000),
      nome: '', custo: 0, preco: null, margem: 0, disponiveis: 10, ingredientes: []
    };
    this.exibindoFormulario = true;
  }

  abrirFormularioEdicao(prato: Prato) {
    this.opcoesIngredientes = this.estoqueService.getDadosInsumos();
    this.modoEdicao = true;
    this.pratoEmEdicao = JSON.parse(JSON.stringify(prato));
    this.exibindoFormulario = true;
  }

  adicionarIngredienteAoPrato() {
    // Começa com o primeiro item da lista do estoque padrão se houver
    const padrao = this.opcoesIngredientes.length > 0 ? this.opcoesIngredientes[0].nome : '';
    this.pratoEmEdicao.ingredientes.push({ nome: padrao, quantidade: null });
    this.recalcularFinancasEdicao();
  }

  removerIngredienteDoPrato(index: number) {
    this.pratoEmEdicao.ingredientes.splice(index, 1);
    this.recalcularFinancasEdicao();
  }

  recalcularFinancasEdicao() {
    let custoTotal = 0;

    this.pratoEmEdicao.ingredientes.forEach((ing: any) => {
      // Procura o valor por kg direto dentro do nosso serviço dinâmico
      const insumoEstoque = this.opcoesIngredientes.find(i => i.nome === ing.nome);
      const precoQuilo = insumoEstoque ? insumoEstoque.custoPorKg : 0;
      custoTotal += ((ing.quantidade || 0) * precoQuilo);
    });

    this.pratoEmEdicao.custo = Math.round(custoTotal * 100) / 100;

    if (this.pratoEmEdicao.preco > 0 && this.pratoEmEdicao.custo > 0) {
      const margemCalculada = ((this.pratoEmEdicao.preco - this.pratoEmEdicao.custo) / this.pratoEmEdicao.custo) * 100;
      this.pratoEmEdicao.margem = Math.round(margemCalculada);
    } else {
      this.pratoEmEdicao.margem = 0;
    }
  }

  salvarPrato() {
    // 🛑 VALIDAÇÕES MÍNIMAS OBRIGATÓRIAS
    if (!this.pratoEmEdicao.nome || !this.pratoEmEdicao.nome.trim()) {
      alert("❌ Erro: É obrigatório dar um nome para o prato!");
      return;
    }

    if (!this.pratoEmEdicao.ingredientes || this.pratoEmEdicao.ingredientes.length === 0) {
      alert("❌ Erro: O prato precisa ter pelo menos 1 ingrediente da lista!");
      return;
    }

    const itemInvalido = this.pratoEmEdicao.ingredientes.some((ing: any) => !ing.quantidade || ing.quantidade <= 0);
    if (itemInvalido) {
      alert("❌ Erro: Informe uma quantidade válida (maior que 0 kg) para todos os ingredientes!");
      return;
    }

    if (!this.pratoEmEdicao.preco || this.pratoEmEdicao.preco <= 0) {
      alert("❌ Erro: O preço de venda deve ser preenchido e maior que R$ 0,00!");
      return;
    }

    // Se passou, salva
    if (this.modoEdicao) {
      const index = this.listaPratos.findIndex(p => p.id === this.pratoEmEdicao.id);
      if (index !== -1) this.listaPratos[index] = this.pratoEmEdicao;
    } else {
      this.listaPratos.push(this.pratoEmEdicao);
    }

    this.exibindoFormulario = false;
  }

  cancelarEdicao() {
    this.exibindoFormulario = false;
  }
}
