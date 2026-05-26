import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, doc, addDoc, updateDoc, deleteDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class EstoqueService {
  private firestore = inject(Firestore);

  // 1. Busca os insumos mapeando os campos exatamente como estão no seu Firebase
  getInsumos(): Observable<any[]> {
    const estoqueCollection = collection(this.firestore, 'estoque');

    return collectionData(estoqueCollection, { idField: 'id' }).pipe(
      map((acoes: any[]) => {
        return acoes.map(item => ({
          id: item.id,
          nome: item.nome,
          quantidade: item.quantidade,
          unidade: item.unidade,
          custoPorKg: item.custoPorKg,
          ultimaCompra: item.ultimaCompra,
          ultimaVerificacao: item.ultimaVerificacao
        }));
      })
    ) as Observable<any[]>;
  }

  getDadosInsumos(): Observable<any[]> {
    return this.getInsumos();
  }

  // 2. Adiciona um novo insumo no banco
  adicionarInsumo(novo: any) {
    const estoqueCollection = collection(this.firestore, 'estoque');
    const { id, ...dadosParaSalvar } = novo;
    return addDoc(estoqueCollection, dadosParaSalvar);
  }

  // 3. Atualiza um insumo existente
  atualizarInsumo(id: string, atualizado: any) {
    const documentoRef = doc(this.firestore, `estoque/${id}`);
    const { id: _, ...dadosParaAtualizar } = atualizado;
    return updateDoc(documentoRef, dadosParaAtualizar);
  }

  // 4. Deleta um insumo do banco
  deletarInsumo(id: string) {
    const documentoRef = doc(this.firestore, `estoque/${id}`);
    return deleteDoc(documentoRef);
  }
} // 🔥 ESTA CHAVE FECHA A CLASSE CERTINHO!
