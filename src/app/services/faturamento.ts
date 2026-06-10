import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, increment, serverTimestamp } from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root'
})
export class FaturamentoService {
  private firestore: Firestore = inject(Firestore);

  /**
   * Soma o valor de um pedido finalizado ao faturamento do dia corrente.
   * @param valorPedido O valor total do pedido que foi concluído.
   */
  async somarAoFaturamentoDiario(valorPedido: number | string): Promise<void> {
    // Garante que o valor seja tratado como um número flutuante válido
    const valor = parseFloat(valorPedido.toString()) || 0;

    // Obtém a data de hoje no formato AAAA-MM-DD
    const hoje = new Date().toISOString().split('T')[0];

    // Referência do documento na coleção 'faturamento' usando a data como ID
    const faturamentoDocRef = doc(this.firestore, 'faturamento', hoje);

    try {
      // Atualiza o documento somando os valores atomicamente (set com merge)
      await setDoc(faturamentoDocRef, {
        total: increment(valor),
        quantidadePedidos: increment(1),
        ultimaAtualizacao: serverTimestamp()
      }, { merge: true });

      console.log(`[Faturamento] R$ ${valor} somados com sucesso ao caixa de hoje (${hoje}).`);
    } catch (error) {
      console.error('❌ Erro ao atualizar faturamento diário no Firestore:', error);
    }
  }
}
