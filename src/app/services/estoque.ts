import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EstoqueService {
  private listaEstoque = [
    { id: 1, nome: 'Tomate', quantidade: 50, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-20', ultimaVerificacao: '2026-03-25', custoPorKg: 15.00 },
    { id: 2, nome: 'Cebola', quantidade: 30, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-18', ultimaVerificacao: '2026-03-24', custoPorKg: 10.00 },
    { id: 3, nome: 'Alho', quantidade: 10, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-15', ultimaVerificacao: '2026-03-22', custoPorKg: 40.00 },
    { id: 4, nome: 'Carne Bovina', quantidade: 5, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-10', ultimaVerificacao: '2026-03-20', custoPorKg: 70.00 },
    { id: 5, nome: 'Frango', quantidade: 8, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-12', ultimaVerificacao: '2026-03-21', custoPorKg: 25.00 },
    { id: 6, nome: 'Massa', quantidade: 25, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-14', ultimaVerificacao: '2026-03-23', custoPorKg: 20.00 },
    { id: 7, nome: 'Queijo', quantidade: 12, unidade: 'Quilogramas (kg)', ultimaCompra: '2026-03-16', ultimaVerificacao: '2026-03-24', custoPorKg: 60.00 },
    { id: 8, nome: 'Alface', quantidade: 15, unidade: 'Unidades', ultimaCompra: '2026-03-22', ultimaVerificacao: '2026-03-25', custoPorKg: 2.00 }
  ];

  getInsumos() {
    return this.listaEstoque;
  }

  getDadosInsumos() {
    return this.listaEstoque;
  }

  adicionarInsumo(novo: any) {
    this.listaEstoque.push(novo);
  }

  atualizarInsumo(id: number, atualizado: any) {
    const index = this.listaEstoque.findIndex(i => i.id === id);
    if (index !== -1) {
      this.listaEstoque[index] = { ...this.listaEstoque[index], ...atualizado };
    }
  }

  deletarInsumo(id: number) {
    const index = this.listaEstoque.findIndex(i => i.id === id);
    if (index !== -1) this.listaEstoque.splice(index, 1);
  }
}
