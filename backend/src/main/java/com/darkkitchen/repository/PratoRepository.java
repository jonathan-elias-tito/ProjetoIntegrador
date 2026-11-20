package com.darkkitchen.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.darkkitchen.model.Prato;

public interface PratoRepository extends JpaRepository<Prato, Long> {
    Optional<Prato> findFirstByNomeIgnoreCase(String nome);
}
