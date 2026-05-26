import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EstoqueService {
  private firestore = inject(Firestore);

  getInsumos(): Observable<any[]> {
    return new Observable((subscriber) => {
      const colRef = collection(this.firestore, 'estoque');

      // 🔥 Usamos onSnapshot diretamente. Adeus erro de tipo de Query!
      const unsubscribe = onSnapshot(colRef,
        (snapshot) => {
          const itens = snapshot.docs.map(doc => {
            const item = doc.data();
            return {
              id: doc.id,
              nome: item['nome'] || '',
              quantidade: item['quantidade'] || 0,
              unidade: item['unidade'] || 'Quilogramas (kg)',
              custoPorKg: item['custoPorKg'] || 0,
              ultimaCompra: item['ultimaCompra'] || '',
              ultimaVerificacao: item['ultimaVerificacao'] || ''
            };
          });
          subscriber.next(itens);
        },
        (error) => subscriber.error(error)
      );

      return () => unsubscribe();
    });
  }

  getDadosInsumos(): Observable<any[]> {
    return this.getInsumos();
  }

  adicionarInsumo(novo: any) {
    const colRef = collection(this.firestore, 'estoque');
    const { id, ...dadosParaSalvar } = novo;
    return addDoc(colRef, dadosParaSalvar);
  }

  atualizarInsumo(id: string, atualizado: any) {
    const documentoRef = doc(this.firestore, `estoque/${id}`);
    const { id: _, ...dadosParaAtualizar } = atualizado;
    return updateDoc(documentoRef, dadosParaAtualizar);
  }

  deletarInsumo(id: string) {
    const documentoRef = doc(this.firestore, `estoque/${id}`);
    return deleteDoc(documentoRef);
  }
}
