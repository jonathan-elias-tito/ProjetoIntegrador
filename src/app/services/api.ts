import { Observable, timer } from 'rxjs';
import { switchMap, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment';

/** Endereço base da API Spring Boot (muda entre desenvolvimento e produção). */
export const API_URL = environment.apiUrl;

/** Onde o token de login do dono fica guardado no navegador. */
export const CHAVE_TOKEN = 'dk_token';

/**
 * Substitui o "tempo real" do Firestore (onSnapshot): repete a consulta
 * a cada X milissegundos enquanto a tela estiver aberta.
 */
export function atualizarPeriodicamente<T>(consulta: () => Observable<T>, intervaloMs = 3000): Observable<T> {
  return timer(0, intervaloMs).pipe(
    switchMap(() => consulta()),
    retry({ delay: intervaloMs })
  );
}

/** Extrai a mensagem de erro que o back-end devolve em { "erro": "..." }. */
export function mensagemDeErro(err: any, padrao = 'Erro de comunicação com o servidor.'): string {
  return err?.error?.erro || padrao;
}
