import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstoqueService } from '../../services/estoque';
import { CardapioService } from '../../services/cardapio';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private estoqueService = inject(EstoqueService);
  private cardapioService = inject(CardapioService);
  private cdr = inject(ChangeDetectorRef);

  listaEstoque: any[] = [];
  listaPratos: any[] = [];

  private subEstoque!: Subscription;
  private subCardapio!: Subscription;

  ngOnInit() {
    this.subEstoque = this.estoqueService.getInsumos().subscribe({
      next: (dados) => {
        this.listaEstoque = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro estoque dashboard:', err)
    });

    this.subCardapio = this.cardapioService.getPratos().subscribe({
      next: (pratos) => {
        this.listaPratos = pratos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro cardapio dashboard:', err)
    });
  }

  ngOnDestroy() {
    if (this.subEstoque) this.subEstoque.unsubscribe();
    if (this.subCardapio) this.subCardapio.unsubscribe();
  }
}
