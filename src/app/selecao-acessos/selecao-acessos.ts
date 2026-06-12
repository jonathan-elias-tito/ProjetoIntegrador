import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-selecao-acessos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './selecao-acessos.html',
  styleUrls: ['./selecao-acessos.css']
})
export class SelecaoAcessosComponent {
  private authService: AuthService = inject(AuthService);
  private router: Router = inject(Router);

  cargoSelecionado: string | null = null;
  modoCadastro: boolean = false;

  email: string = '';
  senha: string = '';
  nome: string = '';

  abrirFormulario(cargo: string) {
    // 🌟 SEPARAÇÃO DAS ÁREAS: Se não for o Dono, vai direto sem pedir login!
    if (cargo === 'cliente') {
      this.router.navigate(['/cliente/cardapio']);
      return;
    }
    if (cargo === 'cozinha') {
      this.router.navigate(['/cozinha-tela']);
      return;
    }
    if (cargo === 'entregador') {
      this.router.navigate(['/entregador-tela']);
      return;
    }

    // Se for o Dono, abre o formulário de login administrativo
    this.cargoSelecionado = cargo;
    this.modoCadastro = false;
    this.limparCampos();
  }

  fecharFormulario() {
    this.cargoSelecionado = null;
    this.limparCampos();
  }

  alternarModo() {
    this.modoCadastro = !this.modoCadastro;
  }

  limparCampos() {
    this.nome = '';
    this.email = '';
    this.senha = '';
  }

  async submeter() {
    if (!this.email || !this.senha) {
      alert('Por favor, preencha as credenciais!');
      return;
    }

    try {
      if (this.modoCadastro) {
        if (!this.nome) {
          alert('Por favor, insira o seu nome!');
          return;
        }
        await this.authService.cadastrar(this.email, this.senha, this.nome, 'dono');
        alert('Administrador cadastrado com sucesso!');
      } else {
        await this.authService.login(this.email, this.senha);
      }
    } catch (error: any) {
      console.error('Erro administrativo:', error);
      alert('Falha na autenticação do painel de gestão.');
    }
  }
}
