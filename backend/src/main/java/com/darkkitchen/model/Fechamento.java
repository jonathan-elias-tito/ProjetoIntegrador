package com.darkkitchen.model;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonRawValue;

import jakarta.persistence.*;

/** Relatório salvo quando o dono fecha a loja (antiga coleção "fechamentos"). */
@Entity
@Table(name = "fechamentos")
public class Fechamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String dataFechamento;
    @Column(name = "timestamp_ms")
    private Long timestamp;
    private BigDecimal faturamentoBruto;
    private BigDecimal despesasFixas;
    private BigDecimal lucroLiquido;
    private String margemLucroPercentual;
    private Integer totalDePedidos;
    private BigDecimal ticketMedio;

    /** Guardados como JSON em texto. */
    @JsonIgnore
    @Column(columnDefinition = "TEXT")
    private String detalheCanaisJson;

    @JsonIgnore
    @Column(columnDefinition = "TEXT")
    private String topPratosVendidosJson;

    @JsonRawValue
    public String getDetalheCanais() { return detalheCanaisJson; }

    @JsonRawValue
    public String getTopPratosVendidos() { return topPratosVendidosJson; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDataFechamento() { return dataFechamento; }
    public void setDataFechamento(String dataFechamento) { this.dataFechamento = dataFechamento; }

    public Long getTimestamp() { return timestamp; }
    public void setTimestamp(Long timestamp) { this.timestamp = timestamp; }

    public BigDecimal getFaturamentoBruto() { return faturamentoBruto; }
    public void setFaturamentoBruto(BigDecimal faturamentoBruto) { this.faturamentoBruto = faturamentoBruto; }

    public BigDecimal getDespesasFixas() { return despesasFixas; }
    public void setDespesasFixas(BigDecimal despesasFixas) { this.despesasFixas = despesasFixas; }

    public BigDecimal getLucroLiquido() { return lucroLiquido; }
    public void setLucroLiquido(BigDecimal lucroLiquido) { this.lucroLiquido = lucroLiquido; }

    public String getMargemLucroPercentual() { return margemLucroPercentual; }
    public void setMargemLucroPercentual(String margemLucroPercentual) { this.margemLucroPercentual = margemLucroPercentual; }

    public Integer getTotalDePedidos() { return totalDePedidos; }
    public void setTotalDePedidos(Integer totalDePedidos) { this.totalDePedidos = totalDePedidos; }

    public BigDecimal getTicketMedio() { return ticketMedio; }
    public void setTicketMedio(BigDecimal ticketMedio) { this.ticketMedio = ticketMedio; }

    public String getDetalheCanaisJson() { return detalheCanaisJson; }
    public void setDetalheCanaisJson(String detalheCanaisJson) { this.detalheCanaisJson = detalheCanaisJson; }

    public String getTopPratosVendidosJson() { return topPratosVendidosJson; }
    public void setTopPratosVendidosJson(String topPratosVendidosJson) { this.topPratosVendidosJson = topPratosVendidosJson; }
}
