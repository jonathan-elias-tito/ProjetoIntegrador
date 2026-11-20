import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth';
import { CHAVE_TOKEN } from './api';

/** Só deixa entrar se o usuário logado tiver um dos cargos esperados. */
export const authGuard = (rolesEsperadas: string[]): CanActivateFn => {
  return async () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const perfil = await auth.getPerfil();

    if (perfil && rolesEsperadas.includes(perfil.cargo)) {
      return true;
    }

    if (perfil) {
      alert('Acesso negado: Seu perfil não tem autorização para ver esta página.');
    }
    // Token ausente ou inválido: limpa a sessão e volta para a seleção
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem('donoLogado');
    return router.createUrlTree(['/selecao']);
  };
};
