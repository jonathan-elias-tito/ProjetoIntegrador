package com.darkkitchen.dto;

import com.darkkitchen.model.Usuario;

/** Resposta do login/cadastro: o token vai no cabeçalho Authorization das próximas chamadas. */
public record AuthResponse(String token, Usuario usuario) {}
