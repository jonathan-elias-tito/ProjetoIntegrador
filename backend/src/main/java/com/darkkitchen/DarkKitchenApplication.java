package com.darkkitchen;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Classe principal. Fica no pacote raiz (com.darkkitchen) para o Spring
 * encontrar automaticamente controllers, services, repositories e entidades
 * de todos os subpacotes.
 */
@SpringBootApplication
public class DarkKitchenApplication {

    public static void main(String[] args) {
        SpringApplication.run(DarkKitchenApplication.class, args);
    }
}
