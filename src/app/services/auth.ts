import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL, CHAVE_TOKEN } from './api';

interface RespostaAuth {
  token: string;
  usuario: { id: number; nome: string; email: string; cargo: string };
}

/** Login e cadastro pelo back-end (substitui o Firebase Auth). */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = `${API_URL}/auth`;

  async cadastrar(email: string, pass: string, nome: string, cargo: string = 'cliente') {
    const r = await firstValueFrom(
      this.http.post<RespostaAuth>(`${this.url}/cadastro`, { email, senha: pass, nome, cargo })
    );
    localStorage.setItem(CHAVE_TOKEN, r.token);
    return r.usuario;
  }

  async login(email: string, pass: string) {
    const r = await firstValueFrom(
      this.http.post<RespostaAuth>(`${this.url}/login`, { email, senha: pass })
    );
    localStorage.setItem(CHAVE_TOKEN, r.token);
    return r.usuario;
  }

  async logout() {
    try {
      await firstValueFrom(this.http.post(`${this.url}/logout`, {}));
    } catch {
      // mesmo se a API não responder, sai localmente
    }
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem('donoLogado');
    this.router.navigate(['/selecao']);
  }

  /** Dados do usuário logado (ou null se o token não vale mais). */
  async getPerfil(): Promise<RespostaAuth['usuario'] | null> {
    if (!this.estaLogado()) return null;
    try {
      return await firstValueFrom(this.http.get<RespostaAuth['usuario']>(`${this.url}/me`));
    } catch {
      return null;
    }
  }

  estaLogado(): boolean {
    return !!localStorage.getItem(CHAVE_TOKEN);
  }
}
