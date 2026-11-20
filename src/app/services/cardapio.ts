import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, firstValueFrom, merge } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { API_URL, atualizarPeriodicamente } from './api';

@Injectable({
  providedIn: 'root'
})
export class CardapioService {
  private http = inject(HttpClient);
  private url = `${API_URL}/cardapio`;

  /** Avisa as telas para recarregar logo depois de salvar/excluir. */
  private recarregar$ = new Subject<void>();

  listar(): Observable<any[]> {
    return this.http.get<any[]>(this.url);
  }

  /** Cardápio atualizado periodicamente e logo após cada alteração. */
  getPratos(intervaloMs = 10000): Observable<any[]> {
    return merge(
      atualizarPeriodicamente(() => this.listar(), intervaloMs),
      this.recarregar$.pipe(switchMap(() => this.listar()))
    );
  }

  async adicionarPrato(novoPrato: any): Promise<any> {
    const { id, ...dados } = novoPrato;
    const r = await firstValueFrom(this.http.post(this.url, dados));
    this.recarregar$.next();
    return r;
  }

  async atualizarPrato(id: number | string, atualizado: any): Promise<any> {
    const { id: _, ...dados } = atualizado;
    const r = await firstValueFrom(this.http.put(`${this.url}/${id}`, dados));
    this.recarregar$.next();
    return r;
  }

  async deletarPrato(id: number | string): Promise<any> {
    const r = await firstValueFrom(this.http.delete(`${this.url}/${id}`));
    this.recarregar$.next();
    return r;
  }
}
