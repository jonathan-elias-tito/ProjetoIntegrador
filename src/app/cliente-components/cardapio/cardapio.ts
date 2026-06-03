import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-cliente-cardapio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cardapio.html'
})
export class CardapioClienteComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  pratos: any[] = [];
  private unsubPratos: any;

  ngOnInit() {
    // CORRIGIDO: Apontando exatamente para a coleção 'cardapio' do seu banco
    const produtosRef = collection(this.firestore, 'cardapio');

    this.unsubPratos = onSnapshot(produtosRef, (snapshot) => {
      this.pratos = [];

      snapshot.forEach(docSnap => {
        if (docSnap.exists()) {
          const dados = docSnap.data();
          this.pratos.push({
            id: docSnap.id,
            nome: dados['nome'] || dados['titulo'] || 'Item sem nome',
            preco: dados['preco'] || dados['valor'] || 0,
            descricao: dados['descricao'] || '',
            imagemUrl: dados['imagemUrl'] || dados['foto'] || ''
          });
        }
      });

      this.cdr.detectChanges();
    }, (error) => {
      console.error('Erro ao escutar cardapio em tempo real:', error);
    });
  }

  ngOnDestroy() {
    if (this.unsubPratos) this.unsubPratos();
  }

  adicionarAoCarrinho(produto: any) {
    const carrinhoAtual = JSON.parse(localStorage.getItem('carrinho_restaurante') || '[]');
    const itemExistente = carrinhoAtual.find((item: any) => item.nome === produto.nome);

    if (itemExistente) {
      itemExistente.quantidade += 1;
    } else {
      carrinhoAtual.push({
        nome: produto.nome,
        quantidade: 1,
        preco: produto.preco
      });
    }

    localStorage.setItem('carrinho_restaurante', JSON.stringify(carrinhoAtual));
    alert(`${produto.nome} adicionado ao carrinho!`);
  }
}
