import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collection, onSnapshot, doc, addDoc, getDocs, writeBatch, setDoc } from '@angular/fire/firestore';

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

  // Status de operação do restaurante (Controla o botão verde/vermelho na tela)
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

  // Múltiplas variações de nome para garantir que linke com o que estiver no seu HTML
  ticketMedio = 0;
  bilheteMedio = 0;

  // Custos individuais
  custoAgua = 150.00;
  custoLuz = 300.00;
  custoFuncionarios = 2000.00;
  custoImpostos = 450.00;

  // QUANTIDADES DE PEDIDOS POR CANAL
  qtdEntrega = 0;
  qtdSalaon = 0;
  qtdRetirada = 0;

  // FATURAMENTO POR CANAL
  faturamentoEntrega = 0;
  faturamentoSalaon = 0;
  faturamentoRetirada = 0;

  // VARIÁVEIS DE EXIBIÇÃO DE MAIS VENDIDOS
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
  custosDetalhados: any[] = [];

  // Lista focada no monitoramento operacional de Salão e Retirada
  pedidosPainel: any[] = [];

  private unsubPedidos: any;
  private unsubConfig: any;

  ngOnInit(): void {
    this.ouvirStatusLoja();
    this.carregarMetricasDoDashboard();
  }

  ngOnDestroy(): void {
    this.desconectarOuvintes();
  }

  private desconectarOuvintes(): void {
    if (this.unsubPedidos) {
      this.unsubPedidos();
      this.unsubPedidos = null;
    }
    if (this.unsubConfig) {
      this.unsubConfig();
      this.unsubConfig = null;
    }
  }

  ouvirStatusLoja(): void {
    const configRef = doc(this.firestore, 'configuracao', 'statusRestaurante');
    this.unsubConfig = onSnapshot(configRef, (docSnap) => {
      if (docSnap.exists()) {
        this.restauranteAberto = docSnap.data()['aberto'];

        if (!this.restauranteAberto) {
          if (this.unsubPedidos) {
            this.unsubPedidos();
            this.unsubPedidos = null;
          }
          this.limparMetricasLocais();
        }
      } else {
        setDoc(configRef, { aberto: true });
        this.restauranteAberto = true;
      }
      this.cdr.detectChanges();
    });
  }

  private limparMetricasLocais(): void {
    this.faturamentoHoje = 0;
    this.lucroTotal = 0;
    this.lucroLiquido = 0;
    this.margemLucro = 0;
    this.pedidosHoje = 0;
    this.totalPedidosHoje = 0;
    this.totalPedidosConcluidos = 0;
    this.ticketMedio = 0;
    this.bilheteMedio = 0;
    this.qtdEntrega = 0;
    this.qtdSalaon = 0;
    this.qtdRetirada = 0;
    this.faturamentoEntrega = 0;
    this.faturamentoSalaon = 0;
    this.faturamentoRetirada = 0;
    this.canalMaisVendidoNome = 'Nenhum';
    this.canalMaisVendidoQtd = 0;
    this.canalMaisPedido = 'Nenhum';
    this.maisPedido = 'Nenhum';
    this.canalMaisVendido = 'Nenhum';
    this.canalMaisLucrativoNome = 'Nenhum';
    this.canalMaisLucrativoValor = 0;
    this.canalMaisRende = 'Nenhum';
    this.maisLucrativo = 'Nenhum';
    this.canalMaisLucrativo = 'Nenhum';
    this.pratosMaisVendidos = [];
    this.pratosMenosVendidos = [];
    this.pratosPerformance = [];
    this.arrayGraficoBarras = [];
    this.maxVendasGrafico = 1;
    this.pedidosPainel = [];
  }

  async alterarStatusRestaurante(): Promise<void> {
    const configRef = doc(this.firestore, 'configuracao', 'statusRestaurante');

    if (this.restauranteAberto) {
      const confirmar = confirm("Atenção! Deseja realmente FECHAR A LOJA?\n\nO painel voltará a zero imediatamente.");
      if (!confirmar) return;

      if (this.unsubPedidos) {
        this.unsubPedidos();
        this.unsubPedidos = null;
      }

      const dadosRelatorio = {
        fat: this.faturamentoHoje,
        lucro: this.faturamentoHoje - this.custosTotais,
        margem: this.margemLucro,
        pedidos: this.totalPedidosHoje,
        ticket: this.ticketMedio,
        qtdE: this.qtdEntrega, fatE: this.faturamentoEntrega,
        qtdS: this.qtdSalaon, fatS: this.faturamentoSalaon,
        qtdR: this.qtdRetirada, fatR: this.faturamentoRetirada,
        pratos: [...this.pratosMaisVendidos]
      };

      this.restauranteAberto = false;
      this.limparMetricasLocais();
      this.cdr.detectChanges();

      try {
        await setDoc(configRef, { aberto: false });
        await this.executarLimpezaEFechamento(dadosRelatorio);
      } catch (e) {
        console.error("Erro na rotina de fechamento:", e);
      }

    } else {
      const confirmarAbrir = confirm("Deseja ABRIR A LOJA para receber novos pedidos?");
      if (!confirmarAbrir) return;

      try {
        await setDoc(configRef, { aberto: true });
        this.restauranteAberto = true;
        this.carregarMetricasDoDashboard();
        this.cdr.detectChanges();
      } catch (e) {
        console.error("Erro ao abrir loja:", e);
      }
    }
  }

  toggleStatusRestaurante(): void {
    this.alterarStatusRestaurante();
  }

  private async executarLimpezaEFechamento(d: any): Promise<void> {
    try {
      const notaDoDia = {
        dataFechamento: new Date().toLocaleString('pt-BR'),
        timestamp: Date.now(),
        faturamentoBruto: d.fat,
        despesasFixas: this.custosTotais,
        lucroLiquido: d.lucro,
        margemLucroPercentual: d.margem.toFixed(2) + '%',
        totalDePedidos: d.pedidos,
        ticketMedio: d.ticket,
        detalheCanais: {
          delivery: { quantidade: d.qtdE, faturamento: d.fatE },
          salao: { quantidade: d.qtdS, faturamento: d.fatS },
          retirada: { quantidade: d.qtdR, faturamento: d.fatR }
        },
        topPratosVendidos: d.pratos
      };

      await addDoc(collection(this.firestore, 'fechamentos'), notaDoDia);

      const pedidosRef = collection(this.firestore, 'pedidos');
      const querySnapshot = await getDocs(pedidosRef);
      const batch = writeBatch(this.firestore);

      querySnapshot.forEach((documento) => {
        batch.delete(documento.ref);
      });

      await batch.commit();
    } catch (erro) {
      console.error("Erro ao limpar dados do Firestore:", erro);
    }
  }

  carregarMetricasDoDashboard(): void {
    const pedidosRef = collection(this.firestore, 'pedidos');

    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      if (!this.restauranteAberto) {
        this.limparMetricasLocais();
        this.cdr.detectChanges();
        return;
      }

      let harmonyFaturamento = 0;
      let totalConcluidos = 0;
      let contEntrega = 0; let contSalao = 0; let contRetirada = 0;
      let fatEntrega = 0; let fatSalao = 0; let fatRetirada = 0;
      const contagemPratos: { [key: string]: { qtd: number, totalR$: number } } = {};

      // Lista temporária para reconstruir o painel de Salão e Retirada atualizado
      const tempPedidosPainel: any[] = [];

      snapshot.forEach(docSnap => {
        const p = docSnap.data();

        // Normalização das strings de status de pedido e pagamento
        const statusPedido = (p['status'] || '').toString().toLowerCase().trim();
        const statusPagamento = (p['pago'] || p['pagamentoStatus'] || p['formaPagamento'] || '').toString().toLowerCase().trim();
        const tipo = (p['tipoPedido'] || p['tipoEntrega'] || '').toString().toLowerCase().trim();

        // Alimenta a listagem do Gerente para Salão e Retirada
        if (tipo === 'salão' || tipo === 'salao' || tipo === 'retirada') {
          tempPedidosPainel.push({
            id: docSnap.id,
            numero: p['numeroPedido'] || p['id'] || docSnap.id.substring(0, 5),
            cliente: p['nomeCliente'] || p['cliente'] || 'Cliente',
            tipo: tipo === 'retirada' ? 'Retirada' : 'Salão',
            status: statusPedido,
            total: parseFloat(p['total'] || p['valorTotal'] || 0)
          });
        }

        // Condicional unificada de validação financeira e de fluxo para o faturamento do Dashboard
        const esValidoParaFaturamento =
          statusPedido === 'entregue' ||
          statusPedido === 'finalizado' ||
          statusPedido === 'concluído' ||
          statusPedido === 'concluido' ||
          statusPedido === 'pago' ||
          statusPedido === 'recebido' ||
          statusPedido === 'aguardando' ||
          statusPagamento === 'pago' ||
          statusPagamento === 'true' ||
          statusPagamento === 'confirmado' ||
          statusPagamento === 'pix';

        if (esValidoParaFaturamento) {
          totalConcluidos++;
          const valorPedido = parseFloat(p['total'] || p['valorTotal'] || 0);
          harmonyFaturamento += valorPedido;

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
              let nomePrato = item.nome || item.produtoNome || p['nomePrato'] || p['titulo'] || item.titulo || 'Novo Prato';

              if (typeof nomePrato === 'string' && nomePrato.trim() === '') {
                nomePrato = 'Novo Prato';
              }

              const qtdPrato = parseInt(item.quantidade || item.qtd || 1);
              const precoPrato = parseFloat(item.preco || item.valorUnitario || valorPedido || 0);

              if (contagemPratos[nomePrato]) {
                contagemPratos[nomePrato].qtd += qtdPrato;
                contagemPratos[nomePrato].totalR$ += (precoPrato * qtdPrato);
              } else {
                contagemPratos[nomePrato] = { qtd: qtdPrato, totalR$: (precoPrato * qtdPrato) };
              }
            });
          }
        }
      });

      // Atualiza a propriedade pública para o HTML ler as linhas de Salão/Retirada
      this.pedidosPainel = tempPedidosPainel;

      this.qtdEntrega = contEntrega;
      this.qtdSalaon = contSalao;
      this.qtdRetirada = contRetirada;
      this.faturamentoEntrega = fatEntrega;
      this.faturamentoSalaon = fatSalao;
      this.faturamentoRetirada = fatRetirada;

      const canaisQtd = [{ nome: 'Delivery', qtd: contEntrega }, { nome: 'Salão', qtd: contSalao }, { nome: 'Retirada', qtd: contRetirada }];
      const vencedorQtd = canaisQtd.reduce((max, c) => c.qtd > max.qtd ? c : max, canaisQtd[0]);
      this.canalMaisVendidoNome = totalConcluidos > 0 ? vencedorQtd.nome : 'Nenhum';
      this.canalMaisPedido = this.canalMaisVendidoNome;
      this.maisPedido = this.canalMaisVendidoNome;
      this.canalMaisVendido = this.canalMaisVendidoNome;

      const canaisFat = [{ nome: 'Delivery', valor: fatEntrega }, { nome: 'Salão', valor: fatSalao }, { nome: 'Retirada', valor: fatRetirada }];
      const vencedorFat = canaisFat.reduce((max, c) => c.valor > max.valor ? c : max, canaisFat[0]);
      this.canalMaisLucrativoNome = harmonyFaturamento > 0 ? vencedorFat.nome : 'Nenhum';
      this.canalMaisRende = this.canalMaisLucrativoNome;
      this.maisLucrativo = this.canalMaisLucrativoNome;
      this.canalMaisLucrativo = this.canalMaisLucrativoNome;

      this.faturamentoHoje = harmonyFaturamento;
      this.totalPedidosConcluidos = totalConcluidos;
      this.pedidosHoje = totalConcluidos;
      this.totalPedidosHoje = totalConcluidos;

      this.ticketMedio = this.totalPedidosConcluidos > 0 ? (this.faturamentoHoje / this.totalPedidosConcluidos) : 0;
      this.bilheteMedio = this.ticketMedio;

      this.lucroTotal = this.faturamentoHoje - this.custosTotais;
      this.lucroLiquido = this.lucroTotal;

      if (this.faturamentoHoje > 0) {
        this.margemLucro = (this.lucroLiquido / this.faturamentoHoje) * 100;
      } else {
        this.margemLucro = 0;
      }

      const listaOrdenada = Object.keys(contagemPratos).map(nome => ({
        nome: nome,
        vendas: contagemPratos[nome].qtd,
        quantidade: contagemPratos[nome].qtd,
        faturamento: contagemPratos[nome].totalR$
      })).sort((a, b) => b.quantidade - a.quantidade);

      this.pratosMaisVendidos = listaOrdenada.slice(0, 3);
      this.pratosMenosVendidos = [...listaOrdenada].reverse().slice(0, 3);

      this.pratosPerformance = listaOrdenada.slice(0, 5);
      this.arrayGraficoBarras = this.pratosPerformance.map(item => ({
        ...item,
        alturaPercentual: listaOrdenada.length > 0 ? (item.quantidade / Math.max(...listaOrdenada.map(o => o.quantidade))) * 100 : 0
      }));
      this.maxVendasGrafico = listaOrdenada.length > 0 ? Math.max(...listaOrdenada.map(o => o.quantidade)) : 1;

      this.custosDetalhados = [
        { categoria: 'Funcionários', valor: this.custoFuncionarios },
        { categoria: 'Luz / Energia', strokeColor: '', valor: this.custoLuz },
        { categoria: 'Água', valor: this.custoAgua },
        { categoria: 'Impostos', valor: this.custoImpostos }
      ];

      this.cdr.detectChanges();
    }, (err) => console.error(err));
  }
}
