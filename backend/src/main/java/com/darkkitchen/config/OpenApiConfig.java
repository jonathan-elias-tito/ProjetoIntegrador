package com.darkkitchen.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

/**
 * Configura o Swagger (documentação da API).
 * Abra /swagger-ui/index.html para ver e testar todas as rotas.
 * Para testar as rotas do dono: faça login em /api/auth/login, copie o "token"
 * e cole no botão "Authorize" (sem escrever "Bearer").
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI darkKitchenOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Dark Kitchen API")
                        .version("1.0")
                        .description("API do Projeto Integrador: pedidos, cardápio, estoque, "
                                + "login do dono, abertura/fechamento da loja e faturamento."))
                .components(new Components()
                        .addSecuritySchemes("token", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")))
                // Envia o token em todas as chamadas depois de clicar em "Authorize"
                .addSecurityItem(new SecurityRequirement().addList("token"));
    }
}
