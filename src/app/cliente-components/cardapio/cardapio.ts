import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { CardapioService } from '../../services/cardapio';
import { DashboardService } from '../../services/dashboard';

@Component({
  selector: 'app-cliente-cardapio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cardapio.html',
  styleUrls: ['./cardapio.css']
})
export class CardapioClienteComponent implements OnInit, OnDestroy {
  private cardapioService = inject(CardapioService);
  private dashboardService = inject(DashboardService);
  private cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  pratos: any[] = [];
  private subPratos?: Subscription;

  ngOnInit() {
    this.subPratos = this.cardapioService.getPratos().subscribe({
      next: (lista) => {
        this.pratos = (lista || []).map((dados: any) => {
          // Extrai apenas o texto do nome do ingrediente para o array de crachás
          const ingredientesLimpos = (dados.ingredientes || []).map((ing: any) => {
            return typeof ing === 'object' ? ing.nome : ing;
          });

          // Limpa barras iniciais para carregar a imagem local corretamente
          let imgPath = dados.imagem || '';
          if (imgPath.startsWith('/')) {
            imgPath = imgPath.substring(1);
          }

          return {
            id: dados.id,
            nome: dados.nome || 'Item sem nome',
            descricao: dados.descricao || '',
            preco: dados.preco || 0,
            imagem: imgPath,
            ingredientes: ingredientesLimpos
          };
        });
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Erro ao buscar dados do cardápio:', error)
    });
  }

  ngOnDestroy() {
    this.subPratos?.unsubscribe();
  }

  async adicionarAoCarrinho(produto: any) {
    try {
      const aberto = await this.dashboardService.estaAberto();
      if (!aberto) {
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
      alert('Não foi possível falar com o servidor. Tente novamente.');
    }
  }
}
