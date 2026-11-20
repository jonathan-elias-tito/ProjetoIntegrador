package com.darkkitchen.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.*;

/** Soma do dia (antiga coleção "faturamento", um documento por data). */
@Entity
@Table(name = "faturamento_diario")
public class FaturamentoDiario {

    @Id
    @Column(name = "dia")
    private LocalDate data;

    private BigDecimal total = BigDecimal.ZERO;
    private Integer quantidadePedidos = 0;
    private LocalDateTime ultimaAtualizacao;

    public FaturamentoDiario() {}

    public FaturamentoDiario(LocalDate data) {
        this.data = data;
    }

    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public Integer getQuantidadePedidos() { return quantidadePedidos; }
    public void setQuantidadePedidos(Integer quantidadePedidos) { this.quantidadePedidos = quantidadePedidos; }

    public LocalDateTime getUltimaAtualizacao() { return ultimaAtualizacao; }
    public void setUltimaAtualizacao(LocalDateTime ultimaAtualizacao) { this.ultimaAtualizacao = ultimaAtualizacao; }
}
