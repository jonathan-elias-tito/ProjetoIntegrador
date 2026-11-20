package com.darkkitchen.model;

import jakarta.persistence.Embeddable;

/** Ingrediente usado na receita de um prato (quantidade em gramas ou unidades). */
@Embeddable
public class IngredientePrato {

    private String nome;
    private Double quantidade;

    public IngredientePrato() {}

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public Double getQuantidade() { return quantidade; }
    public void setQuantidade(Double quantidade) { this.quantidade = quantidade; }
}
