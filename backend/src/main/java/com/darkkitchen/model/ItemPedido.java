package com.darkkitchen.model;

import java.math.BigDecimal;

import jakarta.persistence.Embeddable;

/** Linha do carrinho dentro de um pedido. */
@Embeddable
public class ItemPedido {

    private String nome;
    private Integer quantidade = 1;
    private BigDecimal preco = BigDecimal.ZERO;

    public ItemPedido() {}

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public Integer getQuantidade() { return quantidade; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }

    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }
}
