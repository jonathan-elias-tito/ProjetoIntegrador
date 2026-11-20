package com.darkkitchen.model;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;

/** Item do cardápio (antiga coleção "cardapio" do Firestore). */
@Entity
@Table(name = "pratos")
public class Prato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(length = 1000)
    private String descricao;

    private String imagem;
    private BigDecimal preco = BigDecimal.ZERO;
    private BigDecimal custo = BigDecimal.ZERO;
    private String margem;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "prato_ingredientes", joinColumns = @JoinColumn(name = "prato_id"))
    private List<IngredientePrato> ingredientes = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public String getImagem() { return imagem; }
    public void setImagem(String imagem) { this.imagem = imagem; }

    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }

    public BigDecimal getCusto() { return custo; }
    public void setCusto(BigDecimal custo) { this.custo = custo; }

    public String getMargem() { return margem; }
    public void setMargem(String margem) { this.margem = margem; }

    public List<IngredientePrato> getIngredientes() { return ingredientes; }
    public void setIngredientes(List<IngredientePrato> ingredientes) {
        this.ingredientes = ingredientes != null ? ingredientes : new ArrayList<>();
    }
}
