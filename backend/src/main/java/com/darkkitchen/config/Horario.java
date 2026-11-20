package com.darkkitchen.config;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;

/** Data/hora sempre no fuso de Brasília, mesmo se o servidor do deploy estiver em UTC. */
public final class Horario {

    public static final ZoneId FUSO = ZoneId.of("America/Sao_Paulo");

    private Horario() {}

    public static LocalDateTime agora() {
        return LocalDateTime.now(FUSO);
    }

    public static LocalDate hoje() {
        return LocalDate.now(FUSO);
    }
}
