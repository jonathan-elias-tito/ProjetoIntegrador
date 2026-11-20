import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  // Mantendo public para o template HTML ler as condicionais de rota sem travar o build
  public router = inject(Router);
  private authService = inject(AuthService);

  /** Botão "Sair" do painel do dono: encerra a sessão no back-end. */
  sair(): void {
    this.authService.logout();
  }
}
