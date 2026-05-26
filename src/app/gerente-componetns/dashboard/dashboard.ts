import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstoqueService } from '../../services/estoque';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
  // 🔥 A linha "styleUrls" foi totalmente apagada daqui para não dar mais o erro NG2008!
})
export class DashboardComponent implements OnInit {
  private estoqueService = inject(EstoqueService);
  listaEstoque: any[] = [];

  ngOnInit() {
    this.estoqueService.getInsumos().subscribe(dados => {
      this.listaEstoque = dados;
    });
  }
}
