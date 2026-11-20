package com.darkkitchen.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.*;

/**
 * Pedido (antiga coleção "pedidos" do Firestore).
 * Os nomes dos campos são os mesmos que o Angular já usava, para as telas
 * continuarem funcionando sem mudar o HTML.
 *
 * Status usados pelas telas: Recebido -> Preparando -> Pronto ->
 *   (Entrega)  Aguardando Coleta -> Em entrega -> entregue
 *   (Salão/Retirada) Finalizado
 */
@Entity
@Table(name = "pedidos")
public class Pedido {

    private static final DateTimeFormatter FORMATO_DATA =
            DateTimeFormatter.ofPattern("dd/MM/yyyy, HH:mm:ss");

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String numeroPedido;
    private String codigoEntrega;
    private String clienteId = "anonimo";
    private String status = "Recebido";
    private String tipoPedido;
    private String tipoEntrega;
    private String formaPagamento;
    private String pago;
    private BigDecimal total = BigDecimal.ZERO;

    private String nomeCompleto;
    private String telefone;
    private String rua;
    private String numero;
    private String complemento;
    private String bairro;
    private String cidade;
    private String estado;
    private String cep;

    private String entregadorNome;
    private String horarioFinalizacao;
    private String statusEstoque;

    /** true quando o valor já foi somado ao faturamento do dia (evita somar duas vezes). */
    @JsonIgnore
    private boolean faturado = false;

    private LocalDateTime criadoEm;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "pedido_itens", joinColumns = @JoinColumn(name = "pedido_id"))
    private List<ItemPedido> itens = new ArrayList<>();

    /** Data no mesmo formato do toLocaleString('pt-BR') que o front usava. */
    @JsonProperty("dataHora")
    public String getDataHora() {
        return criadoEm != null ? criadoEm.format(FORMATO_DATA) : "";
    }

    /** A tela do entregador lê "codigoConfirmacao"; é o mesmo código do cliente. */
    @JsonProperty(value = "codigoConfirmacao", access = JsonProperty.Access.READ_ONLY)
    public String getCodigoConfirmacao() {
        return codigoEntrega;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumeroPedido() { return numeroPedido; }
    public void setNumeroPedido(String numeroPedido) { this.numeroPedido = numeroPedido; }

    public String getCodigoEntrega() { return codigoEntrega; }
    public void setCodigoEntrega(String codigoEntrega) { this.codigoEntrega = codigoEntrega; }

    public String getClienteId() { return clienteId; }
    public void setClienteId(String clienteId) { this.clienteId = clienteId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTipoPedido() { return tipoPedido; }
    public void setTipoPedido(String tipoPedido) { this.tipoPedido = tipoPedido; }

    public String getTipoEntrega() { return tipoEntrega; }
    public void setTipoEntrega(String tipoEntrega) { this.tipoEntrega = tipoEntrega; }

    public String getFormaPagamento() { return formaPagamento; }
    public void setFormaPagamento(String formaPagamento) { this.formaPagamento = formaPagamento; }

    public String getPago() { return pago; }
    public void setPago(String pago) { this.pago = pago; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public String getNomeCompleto() { return nomeCompleto; }
    public void setNomeCompleto(String nomeCompleto) { this.nomeCompleto = nomeCompleto; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getRua() { return rua; }
    public void setRua(String rua) { this.rua = rua; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public String getComplemento() { return complemento; }
    public void setComplemento(String complemento) { this.complemento = complemento; }

    public String getBairro() { return bairro; }
    public void setBairro(String bairro) { this.bairro = bairro; }

    public String getCidade() { return cidade; }
    public void setCidade(String cidade) { this.cidade = cidade; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getCep() { return cep; }
    public void setCep(String cep) { this.cep = cep; }

    public String getEntregadorNome() { return entregadorNome; }
    public void setEntregadorNome(String entregadorNome) { this.entregadorNome = entregadorNome; }

    public String getHorarioFinalizacao() { return horarioFinalizacao; }
    public void setHorarioFinalizacao(String horarioFinalizacao) { this.horarioFinalizacao = horarioFinalizacao; }

    public String getStatusEstoque() { return statusEstoque; }
    public void setStatusEstoque(String statusEstoque) { this.statusEstoque = statusEstoque; }

    public boolean isFaturado() { return faturado; }
    public void setFaturado(boolean faturado) { this.faturado = faturado; }

    @JsonIgnore
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(LocalDateTime criadoEm) { this.criadoEm = criadoEm; }

    public List<ItemPedido> getItens() { return itens; }
    public void setItens(List<ItemPedido> itens) {
        this.itens = itens != null ? itens : new ArrayList<>();
    }
}
