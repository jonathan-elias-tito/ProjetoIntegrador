package com.darkkitchen.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.darkkitchen.model.ConfiguracaoRestaurante;

public interface ConfiguracaoRestauranteRepository extends JpaRepository<ConfiguracaoRestaurante, Long> {
}
