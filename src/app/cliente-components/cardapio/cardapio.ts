import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot, doc, getDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-cliente-cardapio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cardapio.html',
  styleUrls: ['./cardapio.css']
})
export class CardapioClienteComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  pratos: any[] = [];
  private unsubPratos: any;

  ngOnInit() {
    const produtosRef = collection(this.firestore, 'cardapio');

    this.unsubPratos = onSnapshot(produtosRef, (snapshot) => {
      this.pratos = [];

      snapshot.forEach(docSnap => {
        if (docSnap.exists()) {
          const dados = docSnap.data();

          // Extrai apenas o texto do nome do ingrediente para o array de crachás
          const ingredientesLimpos = (dados['ingredientes'] || []).map((ing: any) => {
            return typeof ing === 'object' ? ing.nome : ing;
          });

          // Limpa barras iniciais para carregar a imagem local corretamente
          let imgPath = dados['imagem'] || dados['imagemUrl'] || '';
          if (imgPath.startsWith('/')) {
            imgPath = imgPath.substring(1);
          }

          this.pratos.push({
            id: docSnap.id,
            nome: dados['nome'] || 'Item sem nome',
            descricao: dados['descricao'] || '', // 🚀 ADICIONADO: Puxa o campo de texto do banco de dados
            preco: dados['preco'] || 0,
            imagem: imgPath,
            ingredientes: ingredientesLimpos
          });
        }
      });

      this.cdr.detectChanges();
    }, (error) => {
      console.error('Erro ao buscar dados do cardápio:', error);
    });
  }

  ngOnDestroy() {
    if (this.unsubPratos) this.unsubPratos();
  }

  async adicionarAoCarrinho(produto: any) {
    try {
      const statusRef = doc(this.firestore, 'configuracao', 'statusRestaurante');
      const statusSnap = await getDoc(statusRef);

      if (statusSnap.exists() && statusSnap.data()['abrose'] === false || (statusSnap.exists() && statusSnap.data()['aberto'] === false)) {
        alert("O restaurante está fechado no momento.");
        return;
      }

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
      alert(`${produto.nome} adicionado ao carrinho! 🎉`);
    } catch (err) {
      console.error("Erro ao adicionar item:", err);
    }
  }
}
