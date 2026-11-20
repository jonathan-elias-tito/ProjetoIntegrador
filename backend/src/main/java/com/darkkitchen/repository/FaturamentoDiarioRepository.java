package com.darkkitchen.repository;

import java.time.LocalDate;

import org.springframework.data.jpa.repository.JpaRepository;

import com.darkkitchen.model.FaturamentoDiario;

public interface FaturamentoDiarioRepository extends JpaRepository<FaturamentoDiario, LocalDate> {
}
