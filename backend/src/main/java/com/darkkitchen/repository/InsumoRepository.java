package com.darkkitchen.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.darkkitchen.model.Insumo;

public interface InsumoRepository extends JpaRepository<Insumo, Long> {
    Optional<Insumo> findFirstByNomeIgnoreCase(String nome);
}
