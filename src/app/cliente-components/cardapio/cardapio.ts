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
          this.pratos.push({
            id: docSnap.id,
            nome: dados['nome'] || dados['titulo'] || 'Item sem nome',
            preco: dados['preco'] || dados['valor'] || 0,
            descricao: dados['descricao'] || '',
            imagemUrl: dados['imagemUrl'] || dados['foto'] || '',
            ingredientes: dados['ingredientes'] || [] // Traz os badges de ingredientes dinamicamente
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

  async adicionarAoCarrinho(produto: any) {
    try {
      const statusRef = doc(this.firestore, 'configuracao', 'statusRestaurante');
      const statusSnap = await getDoc(statusRef);

      if (statusSnap.exists() && statusSnap.data()['aberto'] === false) {
        alert("Desculpe, o restaurante acabou de fechar o caixa! Não é possível adicionar novos itens.");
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
      console.error("Erro ao verificar status do restaurante:", err);
    }
  }
}
