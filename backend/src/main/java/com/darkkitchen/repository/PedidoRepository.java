package com.darkkitchen.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.darkkitchen.model.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
}
