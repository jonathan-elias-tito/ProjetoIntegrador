package com.darkkitchen.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.darkkitchen.model.IngredientePrato;
import com.darkkitchen.model.Insumo;
import com.darkkitchen.model.ItemPedido;
import com.darkkitchen.model.Pedido;
import com.darkkitchen.model.Prato;
import com.darkkitchen.repository.InsumoRepository;
import com.darkkitchen.repository.PratoRepository;

/**
 * Dá baixa no estoque quando um pedido é criado.
 * (Antes isso era feito no navegador e só funcionava com a tela de estoque aberta.)
 */
@Service
public class EstoqueService {

    private final InsumoRepository insumoRepository;
    private final PratoRepository pratoRepository;

    public EstoqueService(InsumoRepository insumoRepository, PratoRepository pratoRepository) {
        this.insumoRepository = insumoRepository;
        this.pratoRepository = pratoRepository;
    }

    public void baixarEstoque(Pedido pedido) {
        for (ItemPedido item : pedido.getItens()) {
            if (item.getNome() == null) continue;
            int qtdItem = item.getQuantidade() != null ? item.getQuantidade() : 1;

            // 1. Venda direta (ex.: "Coca Cola" cadastrada no estoque com o mesmo nome)
            insumoRepository.findFirstByNomeIgnoreCase(item.getNome().trim())
                    .ifPresent(insumo -> subtrair(insumo, qtdItem));

            // 2. Ingredientes da receita do prato (quantidade da receita em gramas)
            Optional<Prato> prato = pratoRepository.findFirstByNomeIgnoreCase(item.getNome().trim());
            if (prato.isPresent()) {
                for (IngredientePrato ing : prato.get().getIngredientes()) {
                    if (ing.getNome() == null || ing.getQuantidade() == null) continue;
                    insumoRepository.findFirstByNomeIgnoreCase(ing.getNome().trim()).ifPresent(insumo -> {
                        String unidade = insumo.getUnidade() != null ? insumo.getUnidade() : "";
                        double fator = unidade.contains("(kg)") || unidade.contains("(L)") ? 1000.0 : 1.0;
                        subtrair(insumo, (ing.getQuantidade() / fator) * qtdItem);
                    });
                }
            }
        }
        pedido.setStatusEstoque("baixado");
    }

    private void subtrair(Insumo insumo, double quantidade) {
        double atual = insumo.getQuantidade() != null ? insumo.getQuantidade() : 0.0;
        double novo = Math.max(0.0, atual - quantidade);
        insumo.setQuantidade(Math.round(novo * 100.0) / 100.0);
        insumoRepository.save(insumo);
    }
}
