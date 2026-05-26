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
  templateUrl: './cardapio.html'
})
export class CardapioComponent implements OnInit, OnDestroy {
  private cardapioService = inject(CardapioService);
  private estoqueService = inject(EstoqueService);
  private cdr = inject(ChangeDetectorRef);

  listaPratos: any[] = [];
  opcoesIngredientes: any[] = []; // Carrega os itens do estoque para vincular no prato

  private subCardapio!: Subscription;
  private subEstoque!: Subscription;

  exibindoFormulario: boolean = false;
  modoEdicao: boolean = false;

  // 🔥 Mapeado exatamente como o seu HTML exige
  pratoEmEdicao: any = {
    id: null,
    nome: '',
    custo: 0,
    preco: 0,
    margem: '0%',
    ingredientes: []
  };

  ngOnInit() {
    // Escuta os pratos do cardápio
    this.subCardapio = this.cardapioService.getPratos().subscribe({
      next: (dados) => {
        this.listaPratos = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao ler cardápio:', err)
    });

    // Escuta o estoque para ter as opções de ingredientes e calcular custos automaticamente
    this.subEstoque = this.estoqueService.getInsumos().subscribe({
      next: (dados) => {
        this.opcoesIngredientes = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao ler estoque para ingredientes:', err)
    });
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.exibindoFormulario = true;
    this.pratoEmEdicao = {
      id: null,
      nome: '',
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
      ...item,
      custo: item.custo || 0,
      margem: item.margem || '0%',
      ingredientes: item.ingredientes ? [...item.ingredientes] : []
    };
    this.recalcularFinancasEdicao();
  }

  cancelarEdicao() {
    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  cancelar() {
    this.cancelarEdicao();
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

    // Calcula o custo com base nos insumos do estoque
    if (this.pratoEmEdicao.ingredientes && this.pratoEmEdicao.ingredientes.length > 0) {
      this.pratoEmEdicao.ingredientes.forEach((ing: any) => {
        const insumoCorrespondente = this.opcoesIngredientes.find(i => i.nome === ing.nome);
        if (insumoCorrespondente && insumoCorrespondente.custoPorKg) {
          custoTotal += (insumoCorrespondente.custoPorKg * (ing.quantidade || 0));
        }
      });
    }

    this.pratoEmEdicao.custo = Number(custoTotal.toFixed(2));

    // Calcula a margem de lucro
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

  salvarPrato() {
    const dadosParaSalvar = {
      nome: this.pratoEmEdicao.nome,
      preco: this.pratoEmEdicao.preco || 0,
      custo: this.pratoEmEdicao.custo || 0,
      margem: this.pratoEmEdicao.margem || '0%',
      ingredientes: this.pratoEmEdicao.ingredientes || []
    };

    if (this.modoEdicao && this.pratoEmEdicao.id) {
      this.cardapioService.atualizarPrato(this.pratoEmEdicao.id, dadosParaSalvar)
        .then(() => {
          this.exibindoFormulario = false;
          this.cdr.detectChanges();
        })
        .catch(err => console.error('Erro ao atualizar prato:', err));
    } else {
      this.cardapioService.adicionarPrato(dadosParaSalvar)
        .then(() => {
          this.exibindoFormulario = false;
          this.cdr.detectChanges();
        })
        .catch(err => console.error('Erro ao adicionar prato:', err));
    }
  }

  deletarPrato(id: string) {
    if (confirm('Deseja realmente excluir este prato do cardápio?')) {
      this.cardapioService.deletarPrato(id)
        .catch(err => console.error('Erro ao deletar prato:', err));
    }
  }

  ngOnDestroy() {
    if (this.subCardapio) this.subCardapio.unsubscribe();
    if (this.subEstoque) this.subEstoque.unsubscribe();
  }
}
