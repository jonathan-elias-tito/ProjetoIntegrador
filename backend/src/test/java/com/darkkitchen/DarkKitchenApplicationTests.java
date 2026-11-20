package com.darkkitchen;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class DarkKitchenApplicationTests {

    @Autowired
    private MockMvc mvc;

    @Test
    void fluxoDoPedido() throws Exception {
        mvc.perform(get("/api/restaurante/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aberto").value(true));

        String json = """
            {"nomeCompleto":"Maria","tipoPedido":"Entrega","formaPagamento":"Pix",
             "itens":[{"nome":"Combo Cheese","quantidade":2,"preco":25.5}]}
            """;
        mvc.perform(post("/api/pedidos").contentType(MediaType.APPLICATION_JSON).content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Recebido"))
                .andExpect(jsonPath("$.total").value(51.0))
                .andExpect(jsonPath("$.tipoEntrega").value("Entrega"))
                .andExpect(jsonPath("$.codigoConfirmacao").isNotEmpty());

        mvc.perform(get("/api/pedidos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nomeCompleto").value("Maria"));
    }

    @Test
    void custosSoComLoginDoDono() throws Exception {
        mvc.perform(get("/api/restaurante/custos")).andExpect(status().isUnauthorized());

        String cadastro = """
            {"nome":"Dono","email":"dono@teste.com","senha":"senha123","cargo":"dono"}
            """;
        String resposta = mvc.perform(post("/api/auth/cadastro").contentType(MediaType.APPLICATION_JSON).content(cadastro))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = resposta.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");

        mvc.perform(put("/api/restaurante/custos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"custoLuz\": 420.5}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.custoLuz").value(420.5))
                .andExpect(jsonPath("$.custoAgua").value(150.0));
    }

    @Test
    void estoqueExigeLoginDoDono() throws Exception {
        mvc.perform(get("/api/estoque")).andExpect(status().isUnauthorized());
    }
}
