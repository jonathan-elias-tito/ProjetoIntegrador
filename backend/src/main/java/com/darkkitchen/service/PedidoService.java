package com.darkkitchen.service;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.darkkitchen.config.Horario;
import com.darkkitchen.model.ItemPedido;
import com.darkkitchen.model.Pedido;
import com.darkkitchen.repository.PedidoRepository;

@Service
public class PedidoService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final PedidoRepository repository;
    private final RestauranteService restauranteService;
    private final EstoqueService estoqueService;
    private final FaturamentoService faturamentoService;

    public PedidoService(PedidoRepository repository, RestauranteService restauranteService,
                         EstoqueService estoqueService, FaturamentoService faturamentoService) {
        this.repository = repository;
        this.restauranteService = restauranteService;
        this.estoqueService = estoqueService;
        this.faturamentoService = faturamentoService;
    }

    public List<Pedido> listar() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    public Pedido buscar(Long id) {
        return repository.findById(id).orElseThrow(() -> new NoSuchElementException("Pedido não encontrado"));
    }

    /** Cliente finaliza o carrinho. */
    @Transactional
    public Pedido criar(Pedido pedido) {
        if (!restauranteService.isAberto()) {
            throw new IllegalStateException("O restaurante está fechado e não está aceitando pedidos.");
        }
        if (pedido.getItens() == null || pedido.getItens().isEmpty()) {
            throw new IllegalArgumentException("O pedido não tem itens.");
        }
        if (pedido.getNomeCompleto() == null || pedido.getNomeCompleto().isBlank()) {
            throw new IllegalArgumentException("Informe o nome do cliente.");
        }

        pedido.setId(null);
        pedido.setStatus("Recebido");
        pedido.setNumeroPedido(String.valueOf(10000 + RANDOM.nextInt(90000)));
        pedido.setCodigoEntrega(String.valueOf(100000 + RANDOM.nextInt(900000)));
        pedido.setCriadoEm(Horario.agora());
        pedido.setFaturado(false);
        pedido.setEntregadorNome(null);
        pedido.setHorarioFinalizacao(null);
        if (pedido.getTipoEntrega() == null) pedido.setTipoEntrega(pedido.getTipoPedido());
        if (pedido.getTipoPedido() == null) pedido.setTipoPedido(pedido.getTipoEntrega());

        // O total é recalculado no servidor (não confia no valor que veio do navegador)
        BigDecimal total = BigDecimal.ZERO;
        for (ItemPedido item : pedido.getItens()) {
            int qtd = item.getQuantidade() != null && item.getQuantidade() > 0 ? item.getQuantidade() : 1;
            item.setQuantidade(qtd);
            BigDecimal preco = item.getPreco() != null ? item.getPreco() : BigDecimal.ZERO;
            total = total.add(preco.multiply(BigDecimal.valueOf(qtd)));
        }
        pedido.setTotal(total);

        estoqueService.baixarEstoque(pedido);
        return repository.save(pedido);
    }

    /** Cozinha / salão mudam a etapa do pedido. */
    @Transactional
    public Pedido atualizarStatus(Long id, String novoStatus) {
        if (novoStatus == null || novoStatus.isBlank()) {
            throw new IllegalArgumentException("Informe o novo status.");
        }
        Pedido p = buscar(id);
        p.setStatus(novoStatus.trim());
        registrarFaturamentoSeConcluido(p);
        return repository.save(p);
    }

    /** Entregador assume a entrega. */
    @Transactional
    public Pedido aceitarEntrega(Long id, String entregadorNome) {
        if (entregadorNome == null || entregadorNome.isBlank()) {
            throw new IllegalArgumentException("Informe o nome do entregador.");
        }
        Pedido p = buscar(id);
        if (p.getEntregadorNome() != null) {
            throw new IllegalStateException("Este pedido já foi aceito por " + p.getEntregadorNome() + ".");
        }
        p.setEntregadorNome(entregadorNome.trim());
        p.setStatus("Em entrega");
        return repository.save(p);
    }

    /** Entregador conclui a entrega digitando o código que o cliente informou. */
    @Transactional
    public Pedido finalizarEntrega(Long id, String codigo) {
        Pedido p = buscar(id);
        if (codigo == null || !codigo.trim().equals(p.getCodigoEntrega())) {
            throw new IllegalArgumentException("Código incorreto! A entrega não foi finalizada.");
        }
        p.setStatus("entregue");
        p.setHorarioFinalizacao(Horario.agora().toString());
        registrarFaturamentoSeConcluido(p);
        return repository.save(p);
    }

    private void registrarFaturamentoSeConcluido(Pedido p) {
        String s = p.getStatus().toLowerCase();
        boolean concluido = s.equals("finalizado") || s.equals("entregue");
        if (concluido && !p.isFaturado()) {
            faturamentoService.somarAoDia(p.getTotal());
            p.setFaturado(true);
        }
    }
}
