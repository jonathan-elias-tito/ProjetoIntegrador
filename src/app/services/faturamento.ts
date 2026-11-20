import { Injectable, inject } from '@angular/core';
import { DashboardService } from './dashboard';
import { Observable } from 'rxjs';

/**
 * O faturamento agora é somado pelo back-end automaticamente quando um pedido
 * vira "Finalizado" ou "entregue". Este serviço só consulta o histórico.
 */
@Injectable({
  providedIn: 'root'
})
export class FaturamentoService {
  private dashboard = inject(DashboardService);

  getFaturamentoDiario(): Observable<any[]> {
    return this.dashboard.getFaturamento();
  }
}
