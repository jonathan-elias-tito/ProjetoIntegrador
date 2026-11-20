import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_URL, atualizarPeriodicamente } from './api';

export interface CustosFixos {
  custoAgua: number;
  custoLuz: number;
  custoFuncionarios: number;
  custoImpostos: number;
}

/** Status da loja (aberta/fechada), custos, fechamento do dia e faturamento. */
@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private url = `${API_URL}/restaurante`;

  getStatus(): Observable<boolean> {
    return this.http.get<{ aberto: boolean }>(`${this.url}/status`).pipe(map(r => r.aberto));
  }

  /** Status da loja atualizado periodicamente (substitui o onSnapshot). */
  getRestauranteStatusRealtime(intervaloMs = 5000): Observable<boolean> {
    return atualizarPeriodicamente(() => this.getStatus(), intervaloMs);
  }

  estaAberto(): Promise<boolean> {
    return firstValueFrom(this.getStatus());
  }

  updateRestauranteStatus(aberto: boolean): Promise<any> {
    return firstValueFrom(this.http.put(`${this.url}/status`, { aberto }));
  }

  /** Salva o relatório do dia, fecha a loja e limpa os pedidos. */
  fecharLoja(relatorio: any): Promise<any> {
    return firstValueFrom(this.http.post(`${this.url}/fechar`, relatorio));
  }

  /** Custos fixos do dia (água, luz, funcionários, impostos), salvos no banco. */
  getCustos(): Promise<CustosFixos> {
    return firstValueFrom(this.http.get<CustosFixos>(`${this.url}/custos`));
  }

  salvarCustos(custos: CustosFixos): Promise<CustosFixos> {
    return firstValueFrom(this.http.put<CustosFixos>(`${this.url}/custos`, custos));
  }

  getFechamentos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}/fechamentos`);
  }

  getFaturamento(): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}/faturamento`);
  }
}
