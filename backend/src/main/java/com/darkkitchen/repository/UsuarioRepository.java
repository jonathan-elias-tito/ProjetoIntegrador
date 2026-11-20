package com.darkkitchen.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.darkkitchen.model.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
    Optional<Usuario> findByToken(String token);
    boolean existsByEmailIgnoreCase(String email);
}
