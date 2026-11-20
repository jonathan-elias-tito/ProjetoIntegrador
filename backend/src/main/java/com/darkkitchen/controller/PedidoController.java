package com.darkkitchen.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.darkkitchen.model.Pedido;
import com.darkkitchen.service.PedidoService;

/**
 * Pedidos. Cliente, cozinha e entregador não fazem login no app,
 * por isso estas rotas são abertas.
 */
@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Pedido> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public Pedido buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<Pedido> criar(@RequestBody Pedido pedido) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(pedido));
    }

    /** Body: { "status": "Preparando" } */
    @PatchMapping("/{id}/status")
    public Pedido atualizarStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.atualizarStatus(id, body.get("status"));
    }

    /** Body: { "entregadorNome": "João" } */
    @PatchMapping("/{id}/aceitar-entrega")
    public Pedido aceitarEntrega(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.aceitarEntrega(id, body.get("entregadorNome"));
    }

    /** Body: { "codigo": "123456" } */
    @PatchMapping("/{id}/finalizar-entrega")
    public Pedido finalizarEntrega(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.finalizarEntrega(id, body.get("codigo"));
    }
}
