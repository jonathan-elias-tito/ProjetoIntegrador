import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  // 🔥 PRECISA SER PUBLIC PARA O APP.HTML ACESSAR O CONTEÚDO DO ROUTER!
  public router = inject(Router);
}
