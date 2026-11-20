package com.darkkitchen.model;

import java.math.BigDecimal;

import jakarta.persistence.*;

/** Item do estoque (antiga coleção "estoque" do Firestore). */
@Entity
@Table(name = "insumos")
public class Insumo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    private Double quantidade = 0.0;
    private String unidade = "Quilogramas (kg)";
    private BigDecimal custoPorKg = BigDecimal.ZERO;
    private String dataCompra;
    private String ultimaCompra;
    private String ultimaVerificacao;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public Double getQuantidade() { return quantidade; }
    public void setQuantidade(Double quantidade) { this.quantidade = quantidade; }

    public String getUnidade() { return unidade; }
    public void setUnidade(String unidade) { this.unidade = unidade; }

    public BigDecimal getCustoPorKg() { return custoPorKg; }
    public void setCustoPorKg(BigDecimal custoPorKg) { this.custoPorKg = custoPorKg; }

    public String getDataCompra() { return dataCompra; }
    public void setDataCompra(String dataCompra) { this.dataCompra = dataCompra; }

    public String getUltimaCompra() { return ultimaCompra; }
    public void setUltimaCompra(String ultimaCompra) { this.ultimaCompra = ultimaCompra; }

    public String getUltimaVerificacao() { return ultimaVerificacao; }
    public void setUltimaVerificacao(String ultimaVerificacao) { this.ultimaVerificacao = ultimaVerificacao; }
}
