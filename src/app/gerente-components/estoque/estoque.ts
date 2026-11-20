import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstoqueService } from '../../services/estoque';
import { Subscription } from 'rxjs';
import { Firestore, collection, collectionData, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './estoque.html'
})
export class EstoqueComponent implements OnInit, OnDestroy {
  private estoqueService = inject(EstoqueService);
  private cdr = inject(ChangeDetectorRef);
  private firestore = inject(Firestore);

  listaEstoque: any[] = [];
  private subEstoque!: Subscription;
  private subPedidos!: Subscription;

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

    this.escutarEBaixarPedidosDoFirestore();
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

    if (this.modoEdicao && itemId) {
      this.estoqueService.atualizarInsumo(itemId, dadosParaSalvar);
    } else {
      this.estoqueService.adicionarInsumo(dadosParaSalvar);
    }

    this.exibindoFormulario = false;
    this.cdr.detectChanges();
  }

  deletarInsumo(item: any) {
    const itemId = item.id || item.uid;
    if (itemId && confirm('Deseja realmente excluir este item do estoque?')) {
      this.estoqueService.deletarInsumo(itemId);
    }
  }

  formatarDataExibicao(data: string): string {
    if (!data) return '';
    const s = data.split('-');
    return s.length === 3 ? `${s[2]}/${s[1]}/${s[0]}` : data;
  }

  private escutarEBaixarPedidosDoFirestore() {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.subPedidos = collectionData(pedidosRef, { idField: 'id' }).subscribe({
      next: (pedidos: any[]) => {
        pedidos.forEach((pedido: any) => {
          // Processa apenas se o pedido for novo no estoque ('pendente')
          if (pedido && pedido.itens && pedido.statusEstoque === 'pendente') {

            pedido.itens.forEach((itemComprado: any) => {

              // 1. ABATIMENTO DIRETO (Ex: Bebida pronta / item de venda direta como "Coca Cola")
              const insumoDireto = this.listaEstoque.find(
                i => i.nome.toLowerCase().trim() === itemComprado.nome.toLowerCase().trim()
              );

              if (insumoDireto) {
                const idInsumo = insumoDireto.id || insumoDireto.uid;
                const quantidadePedida = itemComprado.quantidade || 1;
                const novaQtd = Math.max(0, insumoDireto.quantidade - quantidadePedida);

                this.estoqueService.atualizarInsumo(idInsumo, { ...insumoDireto, quantidade: novaQtd });
              }

              // 2. ABATIMENTO POR INGREDIENTE DO CARDÁPIO (Ex: "Frango Combinado" -> Abate "Frango" e "Pão Brioche")
              if (itemComprado.ingredientes && Array.isArray(itemComprado.ingredientes)) {
                itemComprado.ingredientes.forEach((ing: any) => {
                  const insumoReceita = this.listaEstoque.find(
                    i => i.nome.toLowerCase().trim() === ing.nome.toLowerCase().trim()
                  );

                  if (insumoReceita) {
                    const idInsumoReceita = insumoReceita.id || insumoReceita.uid;
                    // Se o item no estoque estiver em Quilo (kg) e a receita em Gramas (g), divide por 1000
                    const fator = insumoReceita.unidade.includes('(kg)') ? 1000 : 1;
                    const valorDesconto = (ing.quantidade / fator) * (itemComprado.quantidade || 1);

                    const novaQtd = Math.max(0, insumoReceita.quantidade - valorDesconto);
                    this.estoqueService.atualizarInsumo(idInsumoReceita, {
                      ...insumoReceita,
                      quantidade: Number(novaQtd.toFixed(2))
                    });
                  }
                });
              }
            });

            // Atualiza o marcador para evitar dupla subtração
            const docRef = doc(this.firestore, `pedidos/${pedido.id}`);
            updateDoc(docRef, { statusEstoque: 'baixado' }).catch(err =>
              console.error('Erro ao atualizar status do pedido no banco:', err)
            );
          }
        });
      },
      error: (err) => console.error('Erro na sincronização de pedidos:', err)
    });
  }

  ngOnDestroy() {
    if (this.subEstoque) this.subEstoque.unsubscribe();
    if (this.subPedidos) this.subPedidos.unsubscribe();
  }
}
