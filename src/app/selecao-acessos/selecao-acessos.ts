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
        this.router.navigate(['/cozinha']);
        break;
      case 'entregador':
        this.router.navigate(['/entregadores']);
        break;
      default:
        console.warn('Perfil de acesso não reconhecido');
    }
  }
}
