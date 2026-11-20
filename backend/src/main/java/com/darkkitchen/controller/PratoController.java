package com.darkkitchen.controller;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.darkkitchen.model.Prato;
import com.darkkitchen.repository.PratoRepository;
import com.darkkitchen.service.AuthService;

/** Cardápio: leitura livre (cliente), alteração só pelo dono. */
@RestController
@RequestMapping("/api/cardapio")
public class PratoController {

    private final PratoRepository repository;
    private final AuthService authService;

    public PratoController(PratoRepository repository, AuthService authService) {
        this.repository = repository;
        this.authService = authService;
    }

    @GetMapping
    public List<Prato> listar() {
        return repository.findAll(Sort.by("nome"));
    }

    @PostMapping
    public ResponseEntity<Prato> criar(@RequestHeader(value = "Authorization", required = false) String auth,
                                       @RequestBody Prato prato) {
        authService.exigirDono(auth);
        validar(prato);
        prato.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(prato));
    }

    @PutMapping("/{id}")
    public Prato atualizar(@RequestHeader(value = "Authorization", required = false) String auth,
                           @PathVariable Long id, @RequestBody Prato prato) {
        authService.exigirDono(auth);
        if (!repository.existsById(id)) throw new NoSuchElementException("Prato não encontrado");
        validar(prato);
        prato.setId(id);
        return repository.save(prato);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@RequestHeader(value = "Authorization", required = false) String auth,
                                        @PathVariable Long id) {
        authService.exigirDono(auth);
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void validar(Prato prato) {
        if (prato.getNome() == null || prato.getNome().isBlank()) {
            throw new IllegalArgumentException("O prato precisa de um nome.");
        }
    }
}
