import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CardapioService {
  private firestore = inject(Firestore);

  getPratos(): Observable<any[]> {
    return new Observable((subscriber) => {
      // 🔄 Mudou de 'produtos' para 'cardapio'
      const colRef = collection(this.firestore, 'cardapio');

      const unsubscribe = onSnapshot(colRef,
        (snapshot) => {
          const pratos = snapshot.docs.map(doc => {
            const prato = doc.data();
            return {
              id: doc.id,
              nome: prato['nome'] || '',
              preco: prato['preco'] || 0,
              ingredientes: prato['ingredientes'] || []
            };
          });
          subscriber.next(pratos);
        },
        (error) => subscriber.error(error)
      );

      return () => unsubscribe();
    });
  }

  adicionarPrato(novoPrato: any) {
    // 🔄 Mudou de 'produtos' para 'cardapio'
    const colRef = collection(this.firestore, 'cardapio');
    const { id, ...dadosParaSalvar } = novoPrato;
    return addDoc(colRef, dadosParaSalvar);
  }

  atualizarPrato(id: string, atualizado: any) {
    // 🔄 Mudou de 'produtos' para 'cardapio'
    const documentoRef = doc(this.firestore, `cardapio/${id}`);
    const { id: _, ...dadosParaAtualizar } = atualizado;
    return updateDoc(documentoRef, dadosParaAtualizar);
  }

  deletarPrato(id: string) {
    // 🔄 Mudou de 'produtos' para 'cardapio'
    const documentoRef = doc(this.firestore, `cardapio/${id}`);
    return deleteDoc(documentoRef);
  }
}
