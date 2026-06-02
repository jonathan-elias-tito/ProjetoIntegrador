import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CarrinhoService {

  private itens: any[] = [];

  constructor() { }

  getItens() {
    return this.itens;
  }

  adicionar(prato: any) {
    // Verifica se o prato já está no carrinho
    const itemExistente = this.itens.find(i => i.id === prato.id);

    if (itemExistente) {
      itemExistente.quantidade += 1;
    } else {
      this.itens.push({
        id: prato.id,
        nome: prato.nome,
        preco: prato.preco,
        quantidade: 1
      });
    }
  }

  limparCarrinho() {
    this.itens = [];
  }

  obterTotal(): number {
    return this.itens.reduce((total, item) => total + (item.preco * item.quantidade), 0);
  }
}
