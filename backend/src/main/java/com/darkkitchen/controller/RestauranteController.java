package com.darkkitchen.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.*;

import com.darkkitchen.model.ConfiguracaoRestaurante;
import com.darkkitchen.model.Fechamento;
import com.darkkitchen.model.FaturamentoDiario;
import com.darkkitchen.service.AuthService;
import com.darkkitchen.service.FaturamentoService;
import com.darkkitchen.service.RestauranteService;

/** Abrir/fechar a loja, relatórios de fechamento e faturamento diário. */
@RestController
@RequestMapping("/api/restaurante")
public class RestauranteController {

    private final RestauranteService restauranteService;
    private final FaturamentoService faturamentoService;
    private final AuthService authService;

    public RestauranteController(RestauranteService restauranteService,
                                 FaturamentoService faturamentoService,
                                 AuthService authService) {
        this.restauranteService = restauranteService;
        this.faturamentoService = faturamentoService;
        this.authService = authService;
    }

    /** Público: cliente, cozinha e entregador consultam se a loja está aberta. */
    @GetMapping("/status")
    public Map<String, Boolean> status() {
        return Map.of("aberto", restauranteService.isAberto());
    }

    /** Body: { "aberto": true } */
    @PutMapping("/status")
    public Map<String, Boolean> alterarStatus(@RequestHeader(value = "Authorization", required = false) String auth,
                                              @RequestBody Map<String, Boolean> body) {
        authService.exigirDono(auth);
        boolean aberto = Boolean.TRUE.equals(body.get("aberto"));
        return Map.of("aberto", restauranteService.definirAberto(aberto).isAberto());
    }

    /** Custos fixos do dia (água, luz, funcionários, impostos). */
    @GetMapping("/custos")
    public Map<String, Object> custos(@RequestHeader(value = "Authorization", required = false) String auth) {
        authService.exigirDono(auth);
        return custosComoMapa(restauranteService.obter());
    }

    /** Body: { "custoAgua": 150, "custoLuz": 300, "custoFuncionarios": 2000, "custoImpostos": 450 } */
    @PutMapping("/custos")
    public Map<String, Object> alterarCustos(@RequestHeader(value = "Authorization", required = false) String auth,
                                             @RequestBody Map<String, Object> body) {
        authService.exigirDono(auth);
        return custosComoMapa(restauranteService.atualizarCustos(body));
    }

    private Map<String, Object> custosComoMapa(ConfiguracaoRestaurante c) {
        return Map.of(
                "custoAgua", c.getCustoAgua(),
                "custoLuz", c.getCustoLuz(),
                "custoFuncionarios", c.getCustoFuncionarios(),
                "custoImpostos", c.getCustoImpostos());
    }

    /** Fecha a loja salvando o relatório do dia e limpando os pedidos. */
    @PostMapping("/fechar")
    public Fechamento fechar(@RequestHeader(value = "Authorization", required = false) String auth,
                             @RequestBody Map<String, Object> relatorio) {
        authService.exigirDono(auth);
        return restauranteService.fechar(relatorio);
    }

    @GetMapping("/fechamentos")
    public List<Fechamento> fechamentos(@RequestHeader(value = "Authorization", required = false) String auth) {
        authService.exigirDono(auth);
        return restauranteService.listarFechamentos();
    }

    @GetMapping("/faturamento")
    public List<FaturamentoDiario> faturamento(@RequestHeader(value = "Authorization", required = false) String auth) {
        authService.exigirDono(auth);
        return faturamentoService.listar();
    }
}
