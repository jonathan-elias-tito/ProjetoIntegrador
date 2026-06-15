import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EstadoGlobalService {
  cardapio: any = {
    exibindoFormulario: false,
    modoEdicao: false,
    pratoEmEdicao: this.getPratoVazio()
  };

  estoque: any = {
    exibindoFormulario: false,
    itemEmEdicao: null
  };

  clientes: any = {
    exibindoFormulario: false,
    clienteEmEdicao: null
  };

  public getPratoVazio() {
    return {
      nome: '',
      descricao: '',
      preco: 0,
      custo: 0,
      margem: '30%',
      imagem: 'assets/',
      ingredientes: []
    };
  }

  public resetCardapio() {
    this.cardapio.exibindoFormulario = false;
    this.cardapio.modoEdicao = false;
    this.cardapio.pratoEmEdicao = this.getPratoVazio();
  }
}
