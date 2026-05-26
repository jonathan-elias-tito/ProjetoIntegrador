import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService } from '../../services/estoque';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './estoque.html',
  styles: [`
    .container-estoque { padding: 25px; font-family: system-ui, -apple-system, sans-serif; background: #fdfdfd; }
    .header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .title { font-size: 1.8rem; margin: 0; font-weight: 700; }
    .subtitle { color: #666; margin: 5px 0 0 0; font-size: 0.95rem; }
    .btn-create { background: #00a86b; color: white; border: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; }

    /* REGRAS DOS CARDS DINÂMICOS */
    .estoque-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
    .estoque-card { border-radius: 12px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 10px rgba(0,0,0,0.02); border: 2px solid transparent; transition: all 0.2s ease; }

    /* Cores Estilo Alto */
    .card-alto { background-color: #f0fdf4; border-color: #bbf7d0; }
    .card-alto .status-badge { background: #00a86b; color: white; }

    /* Cores Estilo Médio */
    .card-medio { background-color: #fefce8; border-color: #fef08a; }
    .card-medio .status-badge { background: #d97706; color: white; }

    /* Cores Estilo Baixo */
    .card-baixo { background-color: #fef2f2; border-color: #fecaca; }
    .card-baixo .status-badge { background: #ea4335; color: white; }

    .card-header-row { display: flex; justify-content: space-between; align-items: center; }
    .item-name { margin: 0; font-size: 1.15rem; color: #1f2937; }
    .status-badge { font-size: 0.75rem; font-weight: bold; padding: 3px 8px; border-radius: 6px; }

    /* Seção Central de Quantidade */
    .qty-display-section { display: flex; align-items: baseline; gap: 6px; margin: 20px 0 10px 0; position: relative; }
    .qty-number { font-size: 2.2rem; font-weight: bold; color: #111827; }
    .qty-unit { color: #4b5563; font-size: 1rem; }
    .qty-arrows { display: flex; flex-direction: column; margin-left: auto; gap: 2px; }
    .qty-arrows button { background: none; border: none; cursor: pointer; font-size: 0.7rem; color: #6b7280; padding: 2px 6px; }
    .qty-arrows button:hover { color: #111; }

    .card-details-dates { border-top: 1px dashed rgba(0,0,0,0.08); padding-top: 10px; font-size: 0.85rem; color: #4b5563; margin-bottom: 15px; }
    .card-details-dates p { margin: 4px 0; }

    .card-footer-actions { display: flex; gap: 10px; border-top: 1px solid rgba(0,0,0,0.05); padding-top: 12px; }
    .btn-card-edit { background: #1f2937; color: white; border: none; padding: 7px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; flex: 1; font-size: 0.85rem; }
    .btn-card-delete { background: #fca5a5; color: #991b1b; border: none; width: 34px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    .btn-card-delete:hover { background: #f87171; }

    /* FORMULÁRIO DE ENTRADA */
    .form-estoque-container { background: white; border: 1px solid #e5e7eb; border-radius: 16px; padding: 30px; max-width: 500px; margin: 0 auto; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
    .form-title { font-size: 1.5rem; margin-top: 0; margin-bottom: 20px; color: #111; }
    .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .form-group label { font-weight: 600; font-size: 0.9rem; color: #374151; }
    .form-group input, .form-group select { padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.95rem; outline: none; background: #fff; }
    .required { color: #ea4335; }
    .form-buttons-row { display: flex; gap: 12px; margin-top: 25px; }
    .btn-save-form { background: #00a86b; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: bold; cursor: pointer; flex: 1; }
    .btn-cancel-form { background: #e5e7eb; color: #374151; border: none; padding: 12px; border-radius: 8px; font-weight: bold; cursor: pointer; flex: 1; }
  `]
})
export class EstoqueComponent implements OnInit, OnDestroy {
  listaEstoque: any[] = [];
  exibindoFormulario = false;
  modoEdicao = false;
  itemEmEdicao: any = {};
  unidadesDisponiveis = ['Quilogramas (kg)', 'Gramas (g)', 'Unidades', 'Litros (L)', 'Mililitros (ml)'];

  private subEstoque!: Subscription;

  constructor(private estoqueService: EstoqueService) {}

  ngOnInit() {
    // 🔥 CORREÇÃO: Escuta as atualizações em tempo real do banco de dados
    this.subEstoque = this.estoqueService.getInsumos().subscribe((dados: any[]) => {
      this.listaEstoque = dados;
    });
  }

  ngOnDestroy() {
    if (this.subEstoque) this.subEstoque.unsubscribe();
  }

  getStatusEstoque(quantidade: number, unidade: string) {
    const valorCritico = unidade === 'Unidades' ? 10 : 6;
    const valorSeguro = unidade === 'Unidades' ? 20 : 15;

    if (quantidade <= valorCritico) {
      return { label: 'Baixo', classe: 'card-baixo' };
    } else if (quantidade > valorCritico && quantidade <= valorSeguro) {
      return { label: 'Médio', classe: 'card-medio' };
    } else {
      return { label: 'Alto', classe: 'card-alto' };
    }
  }

  alterarQuantidadeRapida(id: string, valor: number) {
    const item = this.listaEstoque.find(i => i.id === id);
    if (item) {
      if (item.quantidade + valor < 0) {
        alert("❌ Erro: Estoque não pode ficar negativo!");
        return;
      }
      const novaQtde = Math.round((item.quantidade + valor) * 100) / 100;
      this.estoqueService.atualizarInsumo(id, { ...item, quantidade: novaQtde });
    }
  }

  abrirFormularioNovo() {
    this.modoEdicao = false;
    this.itemEmEdicao = {
      nome: '',
      quantidade: null,
      unidade: 'Quilogramas (kg)',
      ultimaCompra: '',
      ultimaVerificacao: '',
      custoPorKg: 10.00
    };
    this.exibindoFormulario = true;
  }

  abrirFormularioEdicao(item: any) {
    this.modoEdicao = true;
    this.itemEmEdicao = JSON.parse(JSON.stringify(item));
    this.exibindoFormulario = true;
  }

  salvarInsumo() {
    if (!this.itemEmEdicao.nome || !this.itemEmEdicao.nome.trim()) {
      alert("❌ Erro: Defina o nome do produto!");
      return;
    }
    if (this.itemEmEdicao.quantidade === null || this.itemEmEdicao.quantidade < 0) {
      alert("❌ Erro: Quantidade inicial inválida!");
      return;
    }
    if (!this.itemEmEdicao.ultimaCompra) {
      alert("❌ Erro: Informe a data da última compra!");
      return;
    }
    if (!this.itemEmEdicao.ultimaVerificacao) {
      alert("❌ Erro: Informe a data de validade!");
      return;
    }

    if (this.modoEdicao) {
      this.estoqueService.atualizarInsumo(this.itemEmEdicao.id, this.itemEmEdicao);
    } else {
      this.estoqueService.adicionarInsumo(this.itemEmEdicao);
    }

    this.exibindoFormulario = false;
  }

  // 🔥 CORREÇÃO: Alinhado o parâmetro para receber string (ID do Firebase) e removido atribuições de array direta
  deletarInsumo(id: string) {
    if (confirm("Deseja remover este insumo permanentemente do estoque?")) {
      this.estoqueService.deletarInsumo(id);
    }
  }

  cancelar() {
    this.exibindoFormulario = false;
  }
}
