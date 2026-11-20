package com.darkkitchen.config;

/** Lançada quando falta login ou o token é inválido (vira HTTP 401). */
public class NaoAutorizadoException extends RuntimeException {
    public NaoAutorizadoException(String mensagem) {
        super(mensagem);
    }
}
