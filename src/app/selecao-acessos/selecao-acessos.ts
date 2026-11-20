import { Component, inject, OnInit } from '@angular/core';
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
export class SelecaoAcessosComponent implements OnInit {
  private authService: AuthService = inject(AuthService);
  private router: Router = inject(Router);

  cargoSelecionado: string | null = null;
  modoCadastro: boolean = false;

  email: string = '';
  senha: string = '';
  nome: string = '';

  ngOnInit() {
    // Ao iniciar a tela, verifica se o dono já possui sessão ativa salva no navegador
    const donoJaLogado = localStorage.getItem('donoLogado') === 'true';
    if (donoJaLogado) {
      // Se sim, redireciona direto para o painel de gerenciamento (coloque aqui a rota real do seu painel)
      this.router.navigate(['/gerente/dashboard']);
    }
  }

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

    // Se o Dono clicar no botão, mas por algum motivo o ngOnInit não pegou, revalida aqui:
    const donoJaLogado = localStorage.getItem('donoLogado') === 'true';
    if (donoJaLogado) {
      this.router.navigate(['/gerente/dashboard']);
      return;
    }

    // Se for o Dono e não estiver logado, abre o formulário de login administrativo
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

        // Salva que o dono está logado após o cadastro bem-sucedido
        localStorage.setItem('donoLogado', 'true');
        this.router.navigate(['/gerente/dashboard']);
      } else {
        await this.authService.login(this.email, this.senha);

        // SALVA A SESSÃO DO DONO: Guarda permanentemente no navegador
        localStorage.setItem('donoLogado', 'true');

        // Redireciona para o painel interno
        this.router.navigate(['/gerente/dashboard']);
      }
    } catch (error: any) {
      console.error('Erro administrativo:', error);
      alert('Falha na autenticação do painel de gestão.');
    }
  }
}
