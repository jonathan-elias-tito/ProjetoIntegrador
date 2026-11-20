package com.darkkitchen.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.darkkitchen.config.Horario;
import com.darkkitchen.model.FaturamentoDiario;
import com.darkkitchen.repository.FaturamentoDiarioRepository;

@Service
public class FaturamentoService {

    private final FaturamentoDiarioRepository repository;

    public FaturamentoService(FaturamentoDiarioRepository repository) {
        this.repository = repository;
    }

    /** Soma o valor de um pedido concluído ao caixa de hoje. */
    @Transactional
    public void somarAoDia(BigDecimal valor) {
        LocalDate hoje = Horario.hoje();
        FaturamentoDiario dia = repository.findById(hoje).orElseGet(() -> new FaturamentoDiario(hoje));
        dia.setTotal(dia.getTotal().add(valor != null ? valor : BigDecimal.ZERO));
        dia.setQuantidadePedidos(dia.getQuantidadePedidos() + 1);
        dia.setUltimaAtualizacao(Horario.agora());
        repository.save(dia);
    }

    public List<FaturamentoDiario> listar() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "data"));
    }
}
