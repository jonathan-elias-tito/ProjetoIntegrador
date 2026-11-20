import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { API_URL, atualizarPeriodicamente } from './api';

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/pedidos`;

  listarPedidos(): Observable<any[]> {
    return this.http.get<any[]>(this.url);
  }

  /** Lista de pedidos atualizada a cada 3 segundos (substitui o onSnapshot). */
  observarPedidos(intervaloMs = 3000): Observable<any[]> {
    return atualizarPeriodicamente(() => this.listarPedidos(), intervaloMs);
  }

  criarPedido(pedido: any): Promise<any> {
    return firstValueFrom(this.http.post<any>(this.url, pedido));
  }

  atualizarStatus(id: number | string, status: string): Promise<any> {
    return firstValueFrom(this.http.patch<any>(`${this.url}/${id}/status`, { status }));
  }

  aceitarEntrega(id: number | string, entregadorNome: string): Promise<any> {
    return firstValueFrom(this.http.patch<any>(`${this.url}/${id}/aceitar-entrega`, { entregadorNome }));
  }

  finalizarEntrega(id: number | string, codigo: string): Promise<any> {
    return firstValueFrom(this.http.patch<any>(`${this.url}/${id}/finalizar-entrega`, { codigo }));
  }
}
