import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, doc, docData, setDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor(private firestore: Firestore) { }

  // Ouve o status do restaurante em tempo real usando docData
  getRestauranteStatusRealtime(): Observable<any> {
    const configDoc = doc(this.firestore, 'configuracoes/restaurante');
    return docData(configDoc);
  }

  // Grava o novo status (true/false) no Firestore
  updateRestauranteStatus(aberto: boolean): Promise<void> {
    const configDoc = doc(this.firestore, 'configuracoes/restaurante');
    return setDoc(configDoc, { aberto: aberto }, { merge: true });
  }

  // Busca a coleção de pedidos
  getPedidos(): Observable<any[]> {
    const pedidosRef = collection(this.firestore, 'pedidos');
    return collectionData(pedidosRef, { idField: 'id' }) as Observable<any[]>;
  }

  // Busca a coleção de estoque
  getEstoque(): Observable<any[]> {
    const estoqueRef = collection(this.firestore, 'estoque');
    return collectionData(estoqueRef, { idField: 'id' }) as Observable<any[]>;
  }
}
