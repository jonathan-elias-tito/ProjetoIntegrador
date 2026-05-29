import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard';
import { Firestore, doc, setDoc, onSnapshot, collection } from '@angular/fire/firestore';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styles: []
})
export class DashboardComponent implements OnInit, OnDestroy {

  restauranteAberto: boolean = false;

  private unsubStatus: any;
  private unsubPedidos: any;
  private unsubEstoque: any;

  faturamentoHoje: number = 0;
  custosTotais: number = 0;
  lucroLiquido: number = 0;
  margemLucro: number = 0;
  pedidosHoje: number = 0;
  ticketMedio: number = 0;

  pratosMaisVendidos: any[] = [];
  pratosMenosVendidos: any[] = [];
  pratosPerformance: any[] = [];
  maxVendasGrafico: number = 10;
  custosDetalhados: any[] = [];

  constructor(
    private dashboardService: DashboardService,
    private firestore: Firestore,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.carregarDadosDoFirebase();
  }

  ngOnDestroy(): void {
    if (this.unsubStatus) this.unsubStatus();
    if (this.unsubPedidos) this.unsubPedidos();
    if (this.unsubEstoque) this.unsubEstoque();
  }

  carregarDadosDoFirebase(): void {

    // 1. STATUS DO RESTAURANTE (Acesso via string literal corrigido para o TS)
    const configDocRef = doc(this.firestore, 'configuracoes/restaurante');
    this.unsubStatus = onSnapshot(configDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const dados = snapshot.data() as Record<string, any>;
        // CORRIGIDO: Acessando via colchetes ['aberto'] para passar nas regras estritas do seu TS
        if (dados && dados['aberto'] !== undefined) {
          this.restauranteAberto = !!dados['aberto'];
        }
      }
      this.cdr.detectChanges();
    }, (err) => console.error('Erro no Status:', err));

    // 2. PEDIDOS
    const pedidosRef = collection(this.firestore, 'pedidos');
    this.unsubPedidos = onSnapshot(pedidosRef, (snapshot) => {
      const pedidos: any[] = [];
      snapshot.forEach(docSnap => {
        const item = docSnap.data() as Record<string, any>;
        pedidos.push({ id: docSnap.id, ...item });
      });

      if (pedidos.length > 0) {
        this.pedidosHoje = pedidos.length;
        this.faturamentoHoje = pedidos.reduce((total, p) => total + (p['valorTotal'] || p['valor'] || 0), 0);
        this.ticketMedio = this.faturamentoHoje / this.pedidosHoje;
        this.custosTotais = this.faturamentoHoje * 0.35;
        this.lucroLiquido = this.faturamentoHoje - this.custosTotais;
        this.margemLucro = this.faturamentoHoje > 0 ? (this.lucroLiquido / this.faturamentoHoje) * 100 : 0;

        this.pratosMaisVendidos = [
          { nome: 'X-Burger Prime', vendas: Math.max(1, Math.round(this.pedidosHoje * 0.4)) },
          { nome: 'Batata Rústica', vendas: Math.max(1, Math.round(this.pedidosHoje * 0.3)) }
        ];
        this.pratosPerformance = [
          { nome: 'Dom', vendas: Math.round(this.pedidosHoje * 0.5) },
          { nome: 'Seg', vendas: Math.round(this.pedidosHoje * 0.8) },
          { nome: 'Hoje', vendas: this.pedidosHoje }
        ];
        this.maxVendasGrafico = this.pedidosHoje + 5;
      } else {
        this.zerarDashboard();
      }
      this.cdr.detectChanges();
    }, (err) => console.error('Erro nos Pedidos:', err));

    // 3. ESTOQUE
    const estoqueRef = collection(this.firestore, 'estoque');
    this.unsubEstoque = onSnapshot(estoqueRef, (snapshot) => {
      const itensEstoque: any[] = [];
      snapshot.forEach(docSnap => {
        const item = docSnap.data() as Record<string, any>;
        itensEstoque.push({ id: docSnap.id, ...item });
      });

      if (itensEstoque.length > 0) {
        this.custosDetalhados = itensEstoque.map(item => ({
          categoria: item['nome'] || 'Item do Estoque',
          valor: item['precoCusto'] || item['preco'] || 0
        }));
      } else {
        this.custosDetalhados = [{ categoria: 'Sem insumos no estoque', valor: 0 }];
      }
      this.cdr.detectChanges();
    }, (err) => console.error('Erro no Estoque:', err));
  }

  zerarDashboard(): void {
    this.faturamentoHoje = 0;
    this.custosTotais = 0;
    this.lucroLiquido = 0;
    this.margemLucro = 0;
    this.pedidosHoje = 0;
    this.ticketMedio = 0;
    this.pratosMaisVendidos = [{ nome: 'Nenhum pedido hoje', vendas: 0 }];
    this.pratosPerformance = [{ nome: 'Hoje', vendas: 0 }];
  }

  toggleStatusRestaurante(): void {
    const proximoStatus = !this.restauranteAberto;
    const configDocRef = doc(this.firestore, 'configuracoes/restaurante');

    setDoc(configDocRef, { aberto: proximoStatus }, { merge: true })
      .then(() => {
        console.log('Status gravado com sucesso:', proximoStatus);
      })
      .catch((err: any) => {
        console.error('Erro ao salvar status:', err);
      });
  }
}
