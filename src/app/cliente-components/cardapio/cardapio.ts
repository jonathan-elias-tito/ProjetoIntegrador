import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';
import { CarrinhoService } from '../../services/carrinho';

@Component({
  selector: 'app-cliente-cardapio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cardapio.html',
  styles: []
})
export class CardapioClienteComponent implements OnInit, OnDestroy {

  pratos: any[] = [];
  private unsubCardapio: any;

  constructor(
    private firestore: Firestore,
    private cdr: ChangeDetectorRef,
    private carrinhoService: CarrinhoService
  ) { }

  ngOnInit(): void {
    this.ouvirCardapioNoFirestore();
  }

  ngOnDestroy(): void {
    if (this.unsubCardapio) this.unsubCardapio();
  }

  ouvirCardapioNoFirestore(): void {
    const cardapioRef = collection(this.firestore, 'cardapio');

    this.unsubCardapio = onSnapshot(cardapioRef, (snapshot) => {
      const listaPratos: any[] = [];

      snapshot.forEach(docSnap => {
        const dados = docSnap.data() as Record<string, any>;

        // Tratamento flexível para o campo de imagem cadastrado no Firestore
        const urlImagem = dados['imagem'] || dados['url'] || dados['foto'] || 'assets/placeholder.jpg';

        // Tratamento para os ingredientes não virem como [object Object]
        let listaIngredientes: string[] = [];
        if (Array.isArray(dados['ingredientes'])) {
          listaIngredientes = dados['ingredientes'];
        } else if (dados['ingredientes'] && typeof dados['ingredientes'] === 'object') {
          // Se foi salvo como objeto/mapa, extrai os valores dele
          listaIngredientes = Object.values(dados['ingredientes']);
        } else if (typeof dados['ingredientes'] === 'string') {
          listaIngredientes = dados['ingredientes'].split(',');
        }

        listaPratos.push({
          id: docSnap.id,
          nome: dados['nome'] || 'Prato sem nome',
          preco: dados['preco'] || 0,
          imagem: urlImagem,
          ingredientes: listaIngredientes
        });
      });

      this.pratos = listaPratos;
      this.cdr.detectChanges();
    }, (err) => console.error('Erro ao buscar o cardápio do cliente:', err));
  }

  adicionarAoCarrinho(prato: any): void {
    this.carrinhoService.adicionar(prato);
    alert(`${prato.nome} foi adicionado ao seu carrinho! 🛒`);
  }
}
