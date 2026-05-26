import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService } from '../../services/estoque';
import { CardapioService } from '../../services/cardapio';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-cardapio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cardapio.html',
  styles: [`
    .container { padding: 25px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #fdfdfd; }
    .header-actions { display: flex; justify-content: space-between; align-items: center; }
    .title { color: #111; margin: 0; font-size: 1.8rem; font-weight: 700; }
    .subtitle { color: #666; margin: 5px 0 25px 0; font-size: 0.95rem; }
    .btn-create { background: #00a86b; color: white; border: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 0.95rem; display: flex; align-items: center; gap: 8px; }
    .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; margin-top: 10px; }
    .menu-card { background: white; border: 1px solid #eef0f2; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.03); display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
    .card-content { padding: 20px; }
    .prato-nome { font-size: 1.3rem; margin: 0 0 15px 0; color: #1a1a1a; font-weight: 600; }
    .section-label { font-size: 0.85rem; color: #777; font-weight: bold; margin: 10px 0 5px 0; }
    .ingredients-list { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 15px; }
    .ingredient-badge { background: #f1f3f5; color: #495057; font-size: 0.8rem; padding: 4px 10px; border-radius: 6px; }
    .financials { border-top: 1px dashed #eef0f2; padding-top: 12px; display: flex; flex-direction: column; gap: 6px; }
    .fin-row { display: flex; justify-content: space-between; font-size: 0.9rem; color: #555; }
    .price-row { font-size: 1rem; font-weight: bold; }
    .text-green { color: #00a86b; }
    .text-teal { color: #008080; font-weight: bold; }
    .card-actions { display: flex; border-top: 1px solid #eef0f2; background: #fafafa; padding: 10px 15px; gap: 8px; justify-content: space-between; align-items: center; }
    .btn-edit { background: #1a1a1a; color: white; border: none; padding: 8px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; flex: 1; font-size: 0.85rem; text-align: center; }
    .btn-delete { background: #ea4335; color: white; border: none; width: 36px; height: 36px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .form-container { background: white; border: 1px solid #e2e8f0; border-radius: 16px; padding: 30px; max-width: 650px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); margin: 0 auto; }
    .form-title { font-size: 1.6rem; margin: 0 0 20px 0; color: #111; }
    .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
    .form-group label { font-weight: bold; font-size: 0.9rem; color: #333; }
    .form-group input, .form-group select { padding: 10px 14px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 0.95rem; outline: none; }
    .ingredients-form-section { margin-bottom: 20px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .btn-add-ingredient { background: #00a86b; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 0.85rem; }
    .ingredient-row { display: flex; gap: 10px; align-items: center; margin-bottom: 10px; }
    .ingredient-row select { flex: 2; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; }
    .input-weight-wrapper { display: flex; align-items: center; border: 1px solid #cbd5e1; border-radius: 8px; padding-right: 10px; flex: 1; background: white; }
    .input-weight-wrapper input { border: none; padding: 10px; width: 100%; border-radius: 8px 0 0 8px; outline: none; }
    .unit-label { color: #666; font-size: 0.9rem; }
    .btn-remove-ingredient { background: #ea4335; color: white; border: none; padding: 10px; border-radius: 8px; cursor: pointer; }
    .financials-form-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-bottom: 25px; }
    .input-disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .form-actions-buttons { display: flex; gap: 15px; }
    .btn-save { background: #00a86b; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: bold; cursor: pointer; flex: 1; font-size: 1rem; }
    .btn-cancel { background: #e2e8f0; color: #333; border: none; padding: 12px; border-radius: 8px; font-weight: bold; cursor: pointer; flex: 1; font-size: 1rem; }
  `]
})
export class CardapioComponent implements OnInit, OnDestroy {
  listaPratos: any[] = [];
  exibindoFormulario = false;
  modoEdicao = false;
  pratoEmEdicao: any = {};
  opcoesIngredientes: any[] = [];

  private subInsumos!: Subscription;
  private subPratos!: Subscription;

  constructor(
    private estoqueService: EstoqueService,
    private cardapioService: CardapioService
  ) {}

  ngOnInit() {
    // CORREÇÃO: Puxa os dados em tempo real usando o método principal getInsumos() para evitar conflitos de tipos
    this.subInsumos = this.estoqueService.getInsumos().subscribe((dados: any[]) => {
      this.opcoesIngredientes = dados;
    });

    // Carrega os pratos em tempo real do Firestore
    this.subPratos = this.cardapioService.getPratos().subscribe((pratos: any[]) => {
      this.listaPratos = pratos;
    });
  }

  ngOnDestroy() {
    if (this.subInsumos) this.subInsumos.unsubscribe();
    if (this.subPratos) this.subPratos.unsubscribe();
  }

  deletarPrato(id: string) {
    if(confirm("Tem certeza que deseja deletar este prato das nuvens?")) {
      this.cardapioService.deletarPrato(id);
    }
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.pratoEmEdicao = {
      nome: '', custo: 0, preco: null, margem: 0, disponiveis: 10, ingredientes: []
    };
    this.exibindoFormulario = true;
  }

  abrirFormularioEdicao(prato: any) {
    this.modoEdicao = true;
    this.pratoEmEdicao = JSON.parse(JSON.stringify(prato));
    this.exibindoFormulario = true;
  }

  adicionarIngredienteAoPrato() {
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
    if (!this.pratoEmEdicao.nome || !this.pratoEmEdicao.nome.trim()) {
      alert("❌ Erro: O nome do prato é obrigatório!");
      return;
    }
    if (!this.pratoEmEdicao.ingredientes || this.pratoEmEdicao.ingredientes.length === 0) {
      alert("❌ Erro: Adicione pelo menos 1 ingrediente!");
      return;
    }
    const itemInvalido = this.pratoEmEdicao.ingredientes.some((ing: any) => !ing.quantidade || ing.quantidade <= 0);
    if (itemInvalido) {
      alert("❌ Erro: Informe uma quantidade válida!");
      return;
    }
    if (!this.pratoEmEdicao.preco || this.pratoEmEdicao.preco <= 0) {
      alert("❌ Erro: O preço deve ser válido!");
      return;
    }

    // CORREÇÃO: Chama a função adicionarPrato correta do CardapioService
    if (this.modoEdicao) {
      this.cardapioService.atualizarPrato(this.pratoEmEdicao.id, this.pratoEmEdicao);
    } else {
      this.cardapioService.adicionarPrato(this.pratoEmEdicao);
    }

    this.exibindoFormulario = false;
  }

  cancelarEdicao() {
    this.exibindoFormulario = false;
  }
}
