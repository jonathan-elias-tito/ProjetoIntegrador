import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot, doc, updateDoc, addDoc, getDocs, writeBatch, setDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-gerente-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private firestore: Firestore = inject(Firestore);
  private cdr = inject(ChangeDetectorRef);

  // Status de operação do restaurante (Garante a mudança de cor Verde/Vermelho no seu HTML)
  restauranteAberto = true;

  // Métricas principais superiores
  faturamentoHoje = 0;
  custosTotais = 2900.00;
  lucroTotal = 0;
  lucroLiquido = 0;
  margemLucro = 0;
  pedidosHoje = 0;
  totalPedidosHoje = 0;
  totalPedidosConcluidos = 0;
  ticketMedio = 0;

  // Custos individuais do HTML
  custoAgua = 150.00;
  custoLuz = 300.00;
  custoFuncionarios = 2000.00;
  custoImpostos = 450.00;

  // QUANTIDADES DE PEDIDOS (Barras de progresso padrão)
  qtdEntrega = 0;
  qtdSalaon = 0;
  qtdRetirada = 0;

  // FATURAMENTO POR CANAL
  faturamentoEntrega = 0;
  faturamentoSalaon = 0;
  faturamentoRetirada = 0;

  // ===================================================================
  // VARIÁVEIS DE EXIBIÇÃO (Múltiplos nomes para garantir o vínculo com o HTML)
  // ===================================================================
  canalMaisVendidoNome = 'Nenhum';
  canalMaisVendidoQtd = 0;
  canalMaisPedido = 'Nenhum';
  maisPedido = 'Nenhum';
  canalMaisVendido = 'Nenhum';

  canalMaisLucrativoNome = 'Nenhum';
  canalMaisLucrativoValor = 0;
  canalMaisRende = 'Nenhum';
  maisLucrativo = 'Nenhum';
  canalMaisLucrativo = 'Nenhum';

  // Rankings e Gráficos
  pratosMaisVendidos: any[] = [];
  pratosMenosVendidos: any[] = [];
  pratosPerformance: any[] = [];
  maxVendasGrafico = 1;
  arrayGraficoBarras: any[] = [];

  // Custos detalhados em array
  custosDetalhados: any[] = [];

  private unsubPedidos: any;
  private unsubConfig: any;

  ngOnInit(): void {
    this.ouvirStatusLoja();
    this.carregarMetricasDoDashboard();
  }

  ngOnDestroy(): void {
    if (this.unsubPedidos) this.unsubPedidos();
    if (this.unsubConfig) this.unsubConfig();
  }

  // Monitora o banco de dados. Só muda o status na tela se você clicar para mudar!
  ouvirStatusLoja(): void {
    const configRef = doc(this.firestore, 'configuracao', 'statusRestaurante');
    this.unsubConfig = onSnapshot(configRef, (docSnap) => {
      if (docSnap.exists()) {
        this.restauranteAberto = docSnap.data()['aberto'];
      } else {
        // Se o documento não existir no banco, cria como aberto para não quebrar
        setDoc(configRef, { aberto: true });
        this.restauranteAberto = true;
      }
      this.cdr.detectChanges();
    });
  }

  // Acionado pelo clique do botão (Independente se chama alterarStatusRestaurante ou toggleStatusRestaurante)
  async alterarStatusRestaurante(): Promise<void> {
    const configRef = doc(this.firestore, 'configuracao', 'statusRestaurante');

    if (this.restauranteAberto) {
      // ----------------------------------------------------
      // FLUXO: FECHAR A LOJA
      // ----------------------------------------------------
      const confirmar = confirm("Atenção! Deseja realmente FECHAR A LOJA?\n\nOs clientes serão bloqueados, a nota será salva e o painel voltará a zero.");
      if (!confirmar) return;

      // 1. Gera a nota fiscal com o faturamento atual e deleta os pedidos da tela
      await this.gerarNotaEFecharCaixa();

      // 2. Salva permanentemente no banco como FECHADO (Fica vermelho fixo)
      try {
        await setDoc(configRef, { aberto: false });
        this.restauranteAberto = false;
        this.cdr.detectChanges();
      } catch (e) {
        console.error("Erro ao fechar loja no Firestore:", e);
      }

    } else {
      // ----------------------------------------------------
      // FLUXO: ABRIR A LOJA
      // ----------------------------------------------------
      const confirmarAbrir = confirm("Deseja ABRIR A LOJA para receber novos pedidos?");
      if (!confirmarAbrir) return;

      try {
        // Como limpamos os pedidos no fechamento, ela abre 100% zerada automaticamente
        await setDoc(configRef, { aberto: true });
        this.restauranteAberto = true;
        this.cdr.detectChanges();
      } catch (e) {
        console.error("Erro ao abrir loja no Firestore:", e);
      }
    }
  }

  toggleStatusRestaurante(): void {
    this.alterarStatusRestaurante();
  }

  // Salva os dados financeiros e limpa a coleção ativa do banco de dados
  async gerarNotaEFecharCaixa(): Promise<void> {
    try {
      const notaDoDia = {
        dataFechamento: new Date().toLocaleString('pt-BR'),
        timestamp: Date.now(),
        faturamentoBruto: this.faturamentoHoje,
        despesasFixas: this.custosTotais,
        lucroLiquido: this.lucroLiquido,
        margemLucroPercentual: this.margemLucro.toFixed(2) + '%',
        totalDePedidos: this.totalPedidosHoje,
        ticketMedio: this.ticketMedio,
        detalheCanais: {
          delivery: { quantidade: this.qtdEntrega, faturamento: this.faturamentoEntrega },
          salao: { quantidade: this.qtdSalaon, faturamento: this.faturamentoSalaon },
          retirada: { quantidade: this.qtdRetirada, faturamento: this.faturamentoRetirada }
        },
        topPratosVendidos: this.pratosMaisVendidos
      };

      // 1. Cria a nota na coleção 'fechamentos'
      await addDoc(collection(this.firestore, 'fechamentos'), notaDoDia);
      alert(`Caixa Fechado com Sucesso!\nNota salva no banco de dados.`);

      // 2. Limpa os documentos de pedidos do banco para resetar os contadores locais
      const pedidosRef = collection(this.firestore, 'pedidos');
      const querySnapshot = await getDocs(pedidosRef);
      const batch = writeBatch(this.firestore);

      querySnapshot.forEach((documento) => {
        batch.delete(documento.ref);
      });

      await batch.commit();

    } catch (erro) {
      console.error("Erro técnico ao salvar fechamento:", erro);
    }
  }

  carregarMetricasDoDashboard(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      let harmonyFaturamento = 0;
      let totalConcluidos = 0;

      let contEntrega = 0; let contSalao = 0; let contRetirada = 0;
      let fatEntrega = 0; let fatSalao = 0; let fatRetirada = 0;

      const contagemPratos: { [key: string]: { qtd: number, totalR$: number } } = {};

      snapshot.forEach(docSnap => {
        const p = docSnap.data();

        const esEntregaConcluida = p['tipoPedido'] === 'Entrega' && p['status'] === 'entregue';
        const esOutroConcluido = p['tipoPedido'] !== 'Entrega' && (p['status'] === 'Finalizado' || p['status'] === 'Concluído' || p['status'] === 'entregue');

        if (esEntregaConcluida || esOutroConcluido) {
          totalConcluidos++;

          const valorPedido = parseFloat(p['total'] || p['valorTotal'] || 0);
          harmonyFaturamento += valorPedido;

          const tipo = (p['tipoPedido'] || '').toLowerCase();

          if (tipo === 'entrega' || tipo === 'delivery') {
            contEntrega++;
            fatEntrega += valorPedido;
          } else if (tipo === 'salão' || tipo === 'salao') {
            contSalao++;
            fatSalao += valorPedido;
          } else if (tipo === 'retirada') {
            contRetirada++;
            fatRetirada += valorPedido;
          }

          const itensPedido = p['itens'] || [];
          if (Array.isArray(itensPedido)) {
            itensPedido.forEach((item: any) => {
              const nomePrato = item.nome || item.produtoNome || 'Item';
              const qtdPrato = parseInt(item.quantidade || item.qtd || 1);
              const precoPrato = parseFloat(item.preco || item.valorUnitario || 0) * qtdPrato;

              if (contagemPratos[nomePrato]) {
                contagemPratos[nomePrato].qtd += qtdPrato;
                contagemPratos[nomePrato].totalR$ += precoPrato;
              } else {
                contagemPratos[nomePrato] = { qtd: qtdPrato, totalR$: precoPrato };
              }
            });
          }
        }
      });

      this.qtdEntrega = contEntrega;
      this.qtdSalaon = contSalao;
      this.qtdRetirada = contRetirada;

      this.faturamentoEntrega = fatEntrega;
      this.faturamentoSalaon = fatSalao;
      this.faturamentoRetirada = fatRetirada;

      const canaisQtd = [{ nome: 'Delivery', qtd: contEntrega }, { nome: 'Salão', qtd: contSalao }, { nome: 'Retirada', qtd: contRetirada }];
      const vencedorQtd = canaisQtd.reduce((max, c) => c.qtd > max.qtd ? c : max, canaisQtd[0]);

      const nomeMaisVendido = totalConcluidos > 0 ? vencedorQtd.nome : 'Nenhum';
      this.canalMaisVendidoNome = nomeMaisVendido;
      this.canalMaisVendidoQtd = vencedorQtd.qtd;
      this.canalMaisPedido = nomeMaisVendido;
      this.maisPedido = nomeMaisVendido;
      this.canalMaisVendido = nomeMaisVendido;

      const canaisFat = [{ nome: 'Delivery', valor: fatEntrega }, { nome: 'Salão', valor: fatSalao }, { nome: 'Retirada', valor: fatRetirada }];
      const vencedorFat = canaisFat.reduce((max, c) => c.valor > max.valor ? c : max, canaisFat[0]);

      const nomeMaisLucrativo = harmonyFaturamento > 0 ? vencedorFat.nome : 'Nenhum';
      this.canalMaisLucrativoNome = nomeMaisLucrativo;
      this.canalMaisLucrativoValor = vencedorFat.valor;
      this.canalMaisRende = nomeMaisLucrativo;
      this.maisLucrativo = nomeMaisLucrativo;
      this.canalMaisLucrativo = nomeMaisLucrativo;

      this.faturamentoHoje = harmonyFaturamento;
      this.totalPedidosConcluidos = totalConcluidos;
      this.pedidosHoje = totalConcluidos;
      this.totalPedidosHoje = totalConcluidos;

      this.ticketMedio = this.totalPedidosConcluidos > 0 ? (this.faturamentoHoje / this.totalPedidosConcluidos) : 0;
      this.lucroTotal = this.faturamentoHoje - this.custosTotais;
      this.lucroLiquido = this.lucroTotal;
      this.margemLucro = this.faturamentoHoje > 0 ? ((this.lucroTotal / this.faturamentoHoje) * 100) : 0;

      const listaOrdenada = Object.keys(contagemPratos).map(nome => ({
        nome: nome,
        vendas: contagemPratos[nome].qtd,
        quantidade: contagemPratos[nome].qtd,
        faturamento: contagemPratos[nome].totalR$
      })).sort((a, b) => b.quantidade - a.quantidade);

      this.pratosMaisVendidos = listaOrdenada.slice(0, 3);
      this.pratosMenosVendidos = [...listaOrdenada].reverse().slice(0, 3);
      this.pratosPerformance = listaOrdenada.slice(0, 5);
      this.arrayGraficoBarras = this.pratosPerformance;

      this.maxVendasGrafico = listaOrdenada.length > 0 ? Math.max(...listaOrdenada.map(o => o.quantidade)) : 1;

      this.custosDetalhados = [
        { categoria: 'Funcionários', valor: this.custoFuncionarios },
        { categoria: 'Luz / Energia', valor: this.custoLuz },
        { categoria: 'Água', valor: this.custoAgua },
        { categoria: 'Impostos', valor: this.custoImpostos }
      ];

      this.cdr.detectChanges();
    }, (err) => console.error(err));
  }
}
