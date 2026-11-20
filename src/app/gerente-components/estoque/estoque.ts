import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService } from '../../services/estoque';
import { Subscription } from 'rxjs';
import { mensagemDeErro } from '../../services/api';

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
    dataCompra: ''
  };

  ngOnInit() {
    this.subEstoque = this.estoqueService.getInsumos().subscribe({
      next: (dados) => {
        this.listaEstoque = dados || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao ler estoque:', err)
    });

    // A baixa de estoque dos pedidos agora é feita pelo back-end ao criar o pedido.
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.exibindoFormulario = true;
    this.itemEmEdicao = {
      id: null,
      nome: '',
      quantidade: null,
      unidade: 'Quilogramas (kg)',
      custoPorKg: null,
      dataCompra: new Date().toISOString().split('T')[0]
    };
    this.cdr.detectChanges();
  }

  abrirFormularioEdicao(item: any) {
    this.modoEdicao = true;
    this.exibindoFormulario = true;
    this.itemEmEdicao = {
      ...item,
      id: item.id || item.uid,
      dataCompra: item.dataCompra || new Date().toISOString().split('T')[0]
    };
    this.cdr.detectChanges();
  }

  cancelar() {
    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  salvarInsumo() {
    if (!this.itemEmEdicao.nome || this.itemEmEdicao.nome.trim() === '') {
      alert('Por favor, preencha o Nome do produto!');
      return;
    }

    if (this.itemEmEdicao.quantidade === null || this.itemEmEdicao.quantidade === undefined || this.itemEmEdicao.quantidade < 0) {
      alert('Por favor, insira uma Quantidade válida!');
      return;
    }

    const itemId = this.itemEmEdicao.id || this.itemEmEdicao.uid;

    const dadosParaSalvar = {
      nome: this.itemEmEdicao.nome.trim(),
      quantidade: Number(this.itemEmEdicao.quantidade),
      unidade: this.itemEmEdicao.unidade || 'Quilogramas (kg)',
      custoPorKg: this.itemEmEdicao.custoPorKg || 0,
      dataCompra: this.itemEmEdicao.dataCompra || new Date().toISOString().split('T')[0]
    };

    const operacao = this.modoEdicao && itemId
      ? this.estoqueService.atualizarInsumo(itemId, dadosParaSalvar)
      : this.estoqueService.adicionarInsumo(dadosParaSalvar);
    operacao.catch(err => alert(mensagemDeErro(err, 'Erro ao salvar o item do estoque.')));

    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  deletarInsumo(item: any) {
    const itemId = item.id || item.uid;
    if (itemId && confirm('Deseja realmente excluir este item do estoque?')) {
      this.estoqueService.deletarInsumo(itemId)
        .catch(err => alert(mensagemDeErro(err, 'Erro ao excluir o item.')));
    }
  }

  formatarDataExibicao(data: string): string {
    if (!data) return '';
    const s = data.split('-');
    return s.length === 3 ? `${s[2]}/${s[1]}/${s[0]}` : data;
  }

  ngOnDestroy() {
    if (this.subEstoque) this.subEstoque.unsubscribe();
  }
}
