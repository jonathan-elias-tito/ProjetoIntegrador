package com.darkkitchen.model;

import java.math.BigDecimal;

import jakarta.persistence.*;

/**
 * Linha única com as configurações da loja: se está aberta e os custos fixos
 * do dia (água, luz, funcionários, impostos) que o dono pode editar no painel.
 */
@Entity
@Table(name = "configuracao_restaurante")
public class ConfiguracaoRestaurante {

    public static final Long ID_UNICO = 1L;

    @Id
    private Long id = ID_UNICO;

    private boolean aberto = true;

    // Valores iniciais iguais aos que estavam fixos no painel
    private BigDecimal custoAgua = new BigDecimal("150.00");
    private BigDecimal custoLuz = new BigDecimal("300.00");
    private BigDecimal custoFuncionarios = new BigDecimal("2000.00");
    private BigDecimal custoImpostos = new BigDecimal("450.00");

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public boolean isAberto() { return aberto; }
    public void setAberto(boolean aberto) { this.aberto = aberto; }

    // Os "!= null" cobrem bancos criados antes destas colunas existirem
    public BigDecimal getCustoAgua() { return custoAgua != null ? custoAgua : new BigDecimal("150.00"); }
    public void setCustoAgua(BigDecimal custoAgua) { this.custoAgua = custoAgua; }

    public BigDecimal getCustoLuz() { return custoLuz != null ? custoLuz : new BigDecimal("300.00"); }
    public void setCustoLuz(BigDecimal custoLuz) { this.custoLuz = custoLuz; }

    public BigDecimal getCustoFuncionarios() { return custoFuncionarios != null ? custoFuncionarios : new BigDecimal("2000.00"); }
    public void setCustoFuncionarios(BigDecimal custoFuncionarios) { this.custoFuncionarios = custoFuncionarios; }

    public BigDecimal getCustoImpostos() { return custoImpostos != null ? custoImpostos : new BigDecimal("450.00"); }
    public void setCustoImpostos(BigDecimal custoImpostos) { this.custoImpostos = custoImpostos; }
}
