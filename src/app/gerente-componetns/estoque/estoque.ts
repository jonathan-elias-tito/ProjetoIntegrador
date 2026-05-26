import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService } from '../../services/estoque';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './estoque.html'
})
export class EstoqueComponent implements OnInit, OnDestroy {
  private estoqueService = inject(EstoqueService);
  private cdr = inject(ChangeDetectorRef);

  listaEstoque: any[] = [];
  private subEstoque!: Subscription;

  exibindoFormulario: boolean = false;
  modoEdicao: boolean = false;
  unidadesDisponiveis: string[] = ['Quilogramas (kg)', 'Gramas (g)', 'Unidades', 'Litros (L)'];

  itemEmEdicao: any = {
    id: null,
    nome: '',
    quantidade: 0,
    unidade: 'Quilogramas (kg)',
    custoPorKg: 0,
    ultimaCompra: '',
    ultimaVerificacao: ''
  };

  ngOnInit() {
    this.subEstoque = this.estoqueService.getInsumos().subscribe({
      next: (dados) => {
        this.listaEstoque = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao ler estoque:', err)
    });
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.exibindoFormulario = true;
    this.itemEmEdicao = {
      id: null,
      nome: '',
      quantidade: null, // Deixa limpo para validação
      unidade: 'Quilogramas (kg)',
      custoPorKg: null,
      ultimaCompra: new Date().toISOString().split('T')[0],
      ultimaVerificacao: new Date().toISOString().split('T')[0]
    };
    this.cdr.detectChanges();
  }

  abrirFormularioEdicao(item: any) {
    this.modoEdicao = true;
    this.exibindoFormulario = true;
    this.itemEmEdicao = { ...item };
    this.cdr.detectChanges();
  }

  cancelar() {
    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  // 🔥 VALIDAÇÃO SEMELHANTE À DO CARDÁPIO: Impede salvamento se faltar informações cruciais
  salvarInsumo() {
    if (!this.itemEmEdicao.nome || this.itemEmEdicao.nome.trim() === '') {
      alert('Por favor, preencha o Nome do produto!');
      return;
    }

    if (this.itemEmEdicao.quantidade === null || this.itemEmEdicao.quantidade === undefined || this.itemEmEdicao.quantidade < 0) {
      alert('Por favor, insira uma Quantidade válida (maior ou igual a 0)!');
      return;
    }

    const dadosParaSalvar = {
      nome: this.itemEmEdicao.nome,
      quantidade: this.itemEmEdicao.quantidade,
      unidade: this.itemEmEdicao.unidade || 'Quilogramas (kg)',
      custoPorKg: this.itemEmEdicao.custoPorKg || 0,
      ultimaCompra: this.itemEmEdicao.ultimaCompra || new Date().toISOString().split('T')[0],
      ultimaVerificacao: this.itemEmEdicao.ultimaVerificacao || new Date().toISOString().split('T')[0]
    };

    if (this.modoEdicao && this.itemEmEdicao.id) {
      this.estoqueService.atualizarInsumo(this.itemEmEdicao.id, dadosParaSalvar);
    } else {
      this.estoqueService.adicionarInsumo(dadosParaSalvar);
    }

    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  deletarInsumo(id: string) {
    if (confirm('Deseja realmente excluir este item do estoque?')) {
      this.estoqueService.deletarInsumo(id);
    }
  }

  getStatusEstoque(quantidade: number, unidade: string): { classe: string, label: string } {
    if (quantidade <= 5) {
      return { classe: 'status-baixo', label: 'Baixo' };
    }
    if (quantidade <= 15) {
      return { classe: 'status-medio', label: 'Médio' };
    }
    return { classe: 'status-alto', label: 'Alto' };
  }

  alterarQuantidadeRapida(id: string, mudanca: number) {
    const item = this.listaEstoque.find(i => i.id === id);
    if (item) {
      const novaQuantidade = Math.max(0, (item.quantidade || 0) + mudanca);
      this.estoqueService.atualizarInsumo(id, { ...item, quantidade: novaQuantidade });
    }
  }

  ngOnDestroy() {
    if (this.subEstoque) {
      this.subEstoque.unsubscribe();
    }
  }
}
