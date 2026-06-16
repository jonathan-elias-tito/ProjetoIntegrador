import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardapioService } from '../../services/cardapio';
import { EstoqueService } from '../../services/estoque';
import { Subscription } from 'rxjs';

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

  abasDisponiveis: string[] = ['Todos'];
  abaSelecionada: string = 'Todos';

  private subCardapio!: Subscription;
  private subEstoque!: Subscription;

  exibindoFormulario: boolean = false;
  modoEdicao: boolean = false;

  pratoEmEdicao: any = {
    id: null,
    nome: '',
    descricao: '',
    imagem: '',
    categoria: '',
    custo: 0,
    preco: 0,
    margem: '0%',
    ingredientes: []
  };

  ngOnInit() {
    this.subCardapio = this.cardapioService.getPratos().subscribe({
      next: (dados) => {
        this.listaPratos = dados || [];
        this.atualizarAbasDinamicamente();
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

  // Sincroniza e padroniza o nome das abas para evitar duplicidade por Letra Maiúscula/Minúscula
  atualizarAbasDinamicamente() {
    const abasMap = new Map<string, string>(); // Chave em lowercase -> Nome original formatado
    abasMap.set('todos', 'Todos');

    // 1. Pega as abas dos pratos reais vindos do banco de dados
    this.listaPratos.forEach(p => {
      if (p.categoria && p.categoria.trim() !== '') {
        const categoriaLimpa = p.categoria.trim();
        const chave = categoriaLimpa.toLowerCase();
        if (!abasMap.has(chave)) {
          abasMap.set(chave, categoriaLimpa);
        }
      }
    });

    // 2. Pega as abas criadas localmente (vazias)
    const abasAdicionais = localStorage.getItem('abas_customizadas');
    if (abasAdicionais) {
      try {
        const parsed = JSON.parse(abasAdicionais);
        parsed.forEach((cat: string) => {
          if (cat && cat.trim() !== '') {
            const categoriaLimpa = cat.trim();
            const chave = categoriaLimpa.toLowerCase();
            if (!abasMap.has(chave)) {
              abasMap.set(chave, categoriaLimpa);
            }
          }
        });
      } catch (e) {
        console.error('Erro ao ler abas customizadas', e);
      }
    }

    this.abasDisponiveis = Array.from(abasMap.values());

    // Mantém a seleção da aba ativa se ela ainda existir (usando verificação segura)
    const abaValida = this.abasDisponiveis.find(a => a.toLowerCase() === this.abaSelecionada.toLowerCase());
    this.abaSelecionada = abaValida ? abaValida : 'Todos';
  }

  get textoBotaoCadastro(): string {
    if (this.abaSelecionada === 'Todos') {
      return '+ Cadastrar Novo Prato';
    }
    return `+ Cadastrar Novo em ${this.abaSelecionada}`;
  }

  selecionarAba(aba: string) {
    this.abaSelecionada = aba;
    this.cdr.detectChanges();
  }

  criarNovaAbaDireto(nomeNovaAba: string) {
    const nomeLimpo = nomeNovaAba.trim();
    if (!nomeLimpo) return;

    const abasAdicionais = localStorage.getItem('abas_customizadas');
    const listaAbas = abasAdicionais ? JSON.parse(abasAdicionais) : [];

    const existe = this.abasDisponiveis.some(a => a.toLowerCase() === nomeLimpo.toLowerCase());

    if (!existe) {
      listaAbas.push(nomeLimpo);
      localStorage.setItem('abas_customizadas', JSON.stringify(listaAbas));
    }

    this.atualizarAbasDinamicamente();

    // Procura o nome exato que ficou registrado nas abas disponíveis
    const abaRegistrada = this.abasDisponiveis.find(a => a.toLowerCase() === nomeLimpo.toLowerCase());
    this.pratoEmEdicao.categoria = abaRegistrada || nomeLimpo;
    this.cdr.detectChanges();
  }

  async renomearAbaAtual() {
    const nomeAntigo = this.abaSelecionada;
    if (nomeAntigo === 'Todos') return;

    const novoNome = prompt(`Digite o novo nome para a aba "${nomeAntigo}":`, nomeAntigo);
    if (!novoNome || novoNome.trim() === '' || novoNome.trim().toLowerCase() === nomeAntigo.toLowerCase()) return;

    const nomeFormatadoNovo = novoNome.trim();
    const lanchesParaAtualizar = this.listaPratos.filter(p => p.categoria && p.categoria.trim().toLowerCase() === nomeAntigo.toLowerCase());

    try {
      for (let lanche of lanchesParaAtualizar) {
        await this.cardapioService.atualizarPrato(lanche.id, { categoria: nomeFormatadoNovo });
      }

      const abasAdicionais = localStorage.getItem('abas_customizadas');
      if (abasAdicionais) {
        let lista = JSON.parse(abasAdicionais);
        lista = lista.map((cat: string) => cat.trim().toLowerCase() === nomeAntigo.toLowerCase() ? nomeFormatadoNovo : cat.trim());
        localStorage.setItem('abas_customizadas', JSON.stringify(lista));
      }

      this.abaSelecionada = nomeFormatadoNovo;
      this.atualizarAbasDinamicamente();
    } catch (err) {
      console.error('Erro ao renomear aba:', err);
    }
  }

  deletarAbaAtual() {
    const nomeAba = this.abaSelecionada;
    if (nomeAba === 'Todos') return;

    const possuiItens = this.listaPratos.some(p => p.categoria && p.categoria.trim().toLowerCase() === nomeAba.toLowerCase());
    if (possuiItens) {
      alert(`Não é possível deletar a aba "${nomeAba}" porque ela possui produtos vinculados.`);
      return;
    }

    if (confirm(`Deseja realmente excluir a aba "${nomeAba}"?`)) {
      const abasAdicionais = localStorage.getItem('abas_customizadas');
      if (abasAdicionais) {
        let lista = JSON.parse(abasAdicionais);
        lista = lista.filter((cat: string) => cat.trim().toLowerCase() !== nomeAba.toLowerCase());
        localStorage.setItem('abas_customizadas', JSON.stringify(lista));
      }
      this.abaSelecionada = 'Todos';
      this.atualizarAbasDinamicamente();
    }
  }

  // Agrupa os elementos na aba "Todos" corrigindo duplicidades por letras maiúsculas/minúsculas
  get categoriasAgrupadas(): { categoria: string, pratos: any[] }[] {
    const grupos = new Map<string, any[]>();
    const nomesOriginais = new Map<string, string>();

    this.listaPratos.forEach(p => {
      const catOriginal = p.categoria && p.categoria.trim() !== '' ? p.categoria.trim() : 'Geral';
      const chave = catOriginal.toLowerCase();

      if (!grupos.has(chave)) {
        grupos.set(chave, []);
        nomesOriginais.set(chave, catOriginal);
      }
      grupos.get(chave)!.push(p);
    });

    return Array.from(grupos.keys()).map(chave => ({
      categoria: nomesOriginais.get(chave)!,
      pratos: grupos.get(chave)!
    }));
  }

  // Filtro definitivo à prova de quebras de Letras Maiúsculas/Minúsculas
  get pratosFiltrados(): any[] {
    return this.listaPratos.filter(p => {
      if (!p.categoria) return false;
      return p.categoria.trim().toLowerCase() === this.abaSelecionada.trim().toLowerCase();
    });
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.exibindoFormulario = true;

    // Resgata o nome exato da aba para salvar no formato correto
    let catPadrao = this.abaSelecionada;
    if (this.abaSelecionada === 'Todos') {
      catPadrao = this.abasDisponiveis[1] || 'Lançamentos';
    }

    this.pratoEmEdicao = {
      id: null,
      nome: '',
      descricao: '',
      imagem: '',
      categoria: catPadrao,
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
      imagem: item.imagem || '',
      categoria: item.categoria || 'Lançamentos',
      preco: item.preco || 0,
      custo: item.custo || 0,
      margem: item.margem || '0%',
      ingredientes: item.ingredientes ? [...item.ingredientes] : []
    };
    this.recalcularFinancasEdicao();
  }

  cancelar() {
    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  adicionarIngredienteAoPrato() {
    this.pratoEmEdicao.ingredientes.push({ nome: '', quantidade: 0 });
    this.cdr.detectChanges();
  }

  removerIngredienteDoPrato(index: number) {
    this.pratoEmEdicao.ingredientes.splice(index, 1);
    this.recalcularFinancasEdicao();
  }

  recalcularFinancasEdicao() {
    let custoTotal = 0;
    if (this.pratoEmEdicao.ingredientes) {
      this.pratoEmEdicao.ingredientes.forEach((ing: any) => {
        const insumo = this.opcoesIngredientes.find(i => i.nome === ing.nome);
        if (insumo) {
          const valorKilo = insumo.custoPorKg || insumo.precoPorKg || insumo.custo || 0;
          custoTotal += (valorKilo * (ing.quantidade / 1000));
        }
      });
    }
    this.pratoEmEdicao.custo = Number(custoTotal.toFixed(2));
    const preco = this.pratoEmEdicao.preco || 0;
    if (preco > 0) {
      this.pratoEmEdicao.margem = (((preco - this.pratoEmEdicao.custo) / preco) * 100).toFixed(0) + '%';
    }
    this.cdr.detectChanges();
  }

  obterCaminhoImagem(caminho: string): string {
    if (!caminho || caminho.trim() === '') {
      return 'assets/ComboBbq.jpg';
    }
    return caminho.trim();
  }

  salvarPrato() {
    if (!this.pratoEmEdicao.nome || !this.pratoEmEdicao.categoria) {
      alert('Por favor, defina o nome e selecione a aba correta para este prato!');
      return;
    }

    // Procura se a categoria digitada/selecionada bate com alguma existente (independente de maiúscula/minúscula)
    const abaCorrespondente = this.abasDisponiveis.find(a => a.toLowerCase() === this.pratoEmEdicao.categoria.trim().toLowerCase());
    const categoriaFinal = abaCorrespondente ? abaCorrespondente : this.pratoEmEdicao.categoria.trim();

    const dados = {
      ...this.pratoEmEdicao,
      categoria: categoriaFinal,
      preco: Number(this.pratoEmEdicao.preco),
      custo: Number(this.pratoEmEdicao.custo)
    };
    delete dados.id;

    if (this.modoEdicao) {
      this.cardapioService.atualizarPrato(this.pratoEmEdicao.id, dados).then(() => {
        this.cancelar();
      });
    } else {
      this.cardapioService.adicionarPrato(dados).then(() => {
        this.cancelar();
      });
    }
  }

  deletarPrato(id: string) {
    if (confirm('Deseja realmente excluir este item?')) {
      this.cardapioService.deletarPrato(id);
    }
  }

  ngOnDestroy() {
    if (this.subCardapio) this.subCardapio.unsubscribe();
    if (this.subEstoque) this.subEstoque.unsubscribe();
  }
}
