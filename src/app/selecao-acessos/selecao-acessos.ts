import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-selecao-acessos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './selecao-acessos.html',
  styles: []
})
export class SelecaoAcessosComponent {

  constructor(private router: Router) { }

  navegarPara(perfil: string): void {
    switch (perfil) {
      case 'dono':
        this.router.navigate(['/dashboard']);
        break;
      case 'cliente':
        this.router.navigate(['/cliente/cardapio']);
        break;
      case 'cozinha':
        this.router.navigate(['/cozinha-tela']);
        break;
      case 'entregador':
        // FORÇA IR PARA A NOVA TELA OPERACIONAL DO ENTREGADOR (O MENU PRETO LATERAL)
        this.router.navigate(['/entregador-tela']);
        break;
      default:
        console.warn('Perfil de acesso não reconhecido:', perfil);
    }
  }
}
