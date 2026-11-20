package com.darkkitchen.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.darkkitchen.model.ConfiguracaoRestaurante;
import com.darkkitchen.model.Fechamento;
import com.darkkitchen.repository.ConfiguracaoRestauranteRepository;
import com.darkkitchen.repository.FechamentoRepository;
import com.darkkitchen.repository.PedidoRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class RestauranteService {

    private final ConfiguracaoRestauranteRepository configRepository;
    private final FechamentoRepository fechamentoRepository;
    private final PedidoRepository pedidoRepository;
    private final ObjectMapper objectMapper;

    public RestauranteService(ConfiguracaoRestauranteRepository configRepository,
                              FechamentoRepository fechamentoRepository,
                              PedidoRepository pedidoRepository,
                              ObjectMapper objectMapper) {
        this.configRepository = configRepository;
        this.fechamentoRepository = fechamentoRepository;
        this.pedidoRepository = pedidoRepository;
        this.objectMapper = objectMapper;
    }

    /** Busca a configuração; se ainda não existe, cria com a loja aberta. */
    @Transactional
    public ConfiguracaoRestaurante obter() {
        return configRepository.findById(ConfiguracaoRestaurante.ID_UNICO)
                .orElseGet(() -> configRepository.save(new ConfiguracaoRestaurante()));
    }

    public boolean isAberto() {
        return obter().isAberto();
    }

    @Transactional
    public ConfiguracaoRestaurante definirAberto(boolean aberto) {
        ConfiguracaoRestaurante config = obter();
        config.setAberto(aberto);
        return configRepository.save(config);
    }

    /** Atualiza os custos fixos do dia. Valores ausentes mantêm o que já estava salvo. */
    @Transactional
    public ConfiguracaoRestaurante atualizarCustos(Map<String, Object> custos) {
        ConfiguracaoRestaurante config = obter();
        if (custos.containsKey("custoAgua")) config.setCustoAgua(valorDeCusto(custos.get("custoAgua"), "Água"));
        if (custos.containsKey("custoLuz")) config.setCustoLuz(valorDeCusto(custos.get("custoLuz"), "Luz"));
        if (custos.containsKey("custoFuncionarios")) config.setCustoFuncionarios(valorDeCusto(custos.get("custoFuncionarios"), "Funcionários"));
        if (custos.containsKey("custoImpostos")) config.setCustoImpostos(valorDeCusto(custos.get("custoImpostos"), "Impostos"));
        return configRepository.save(config);
    }

    private BigDecimal valorDeCusto(Object valor, String nome) {
        BigDecimal numero;
        try {
            numero = new BigDecimal(String.valueOf(valor).replace(",", "."));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Valor inválido para " + nome + ".");
        }
        if (numero.signum() < 0) {
            throw new IllegalArgumentException("O custo de " + nome + " não pode ser negativo.");
        }
        return numero;
    }

    /**
     * Fecha a loja: salva o relatório do dia, marca a loja como fechada
     * e apaga os pedidos do dia (mesmo comportamento que o app tinha no Firebase).
     */
    @Transactional
    public Fechamento fechar(Map<String, Object> relatorio) {
        Fechamento f = new Fechamento();
        f.setDataFechamento(texto(relatorio.get("dataFechamento")));
        f.setTimestamp(relatorio.get("timestamp") instanceof Number n ? n.longValue() : System.currentTimeMillis());
        f.setFaturamentoBruto(numero(relatorio.get("faturamentoBruto")));
        f.setDespesasFixas(numero(relatorio.get("despesasFixas")));
        f.setLucroLiquido(numero(relatorio.get("lucroLiquido")));
        f.setMargemLucroPercentual(texto(relatorio.get("margemLucroPercentual")));
        f.setTotalDePedidos(numero(relatorio.get("totalDePedidos")).intValue());
        f.setTicketMedio(numero(relatorio.get("ticketMedio")));
        f.setDetalheCanaisJson(json(relatorio.get("detalheCanais")));
        f.setTopPratosVendidosJson(json(relatorio.get("topPratosVendidos")));
        Fechamento salvo = fechamentoRepository.save(f);

        definirAberto(false);
        pedidoRepository.deleteAll();
        return salvo;
    }

    public List<Fechamento> listarFechamentos() {
        return fechamentoRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }

    private String texto(Object valor) {
        return valor != null ? valor.toString() : null;
    }

    private BigDecimal numero(Object valor) {
        if (valor == null) return BigDecimal.ZERO;
        try {
            return new BigDecimal(valor.toString());
        } catch (NumberFormatException e) {
            return BigDecimal.ZERO;
        }
    }

    private String json(Object valor) {
        if (valor == null) return null;
        try {
            return objectMapper.writeValueAsString(valor);
        } catch (JsonProcessingException e) {
            return null;
        }
    }
}
