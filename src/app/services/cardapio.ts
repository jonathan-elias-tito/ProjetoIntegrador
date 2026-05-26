import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, addDoc, doc, updateDoc, deleteDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CardapioService {

  constructor(private firestore: Firestore) {}

  getPratos(): Observable<any[]> {
    const cardapioCollection = collection(this.firestore, 'cardapio');
    return collectionData(cardapioCollection, { idField: 'id' }) as Observable<any[]>;
  }

  adicionarPrato(novoPrato: any) {
    const cardapioCollection = collection(this.firestore, 'cardapio');
    const { id, ...dadosParaSalvar } = novoPrato;
    return addDoc(cardapioCollection, dadosParaSalvar);
  }

  atualizarPrato(id: string, atualizado: any) {
    const documentoRef = doc(this.firestore, `cardapio/${id}`);
    const { id: _, ...dadosParaAtualizar } = atualizado;
    return updateDoc(documentoRef, dadosParaAtualizar);
  }

  deletarPrato(id: string) {
    const documentoRef = doc(this.firestore, `cardapio/${id}`);
    return deleteDoc(documentoRef);
  }
}
