package com.darkkitchen.controller;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.darkkitchen.model.Insumo;
import com.darkkitchen.repository.InsumoRepository;
import com.darkkitchen.service.AuthService;

/** Estoque: só o dono usa estas rotas. */
@RestController
@RequestMapping("/api/estoque")
public class InsumoController {

    private final InsumoRepository repository;
    private final AuthService authService;

    public InsumoController(InsumoRepository repository, AuthService authService) {
        this.repository = repository;
        this.authService = authService;
    }

    @GetMapping
    public List<Insumo> listar(@RequestHeader(value = "Authorization", required = false) String auth) {
        authService.exigirDono(auth);
        return repository.findAll(Sort.by("nome"));
    }

    @PostMapping
    public ResponseEntity<Insumo> criar(@RequestHeader(value = "Authorization", required = false) String auth,
                                        @RequestBody Insumo insumo) {
        authService.exigirDono(auth);
        validar(insumo);
        insumo.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(insumo));
    }

    @PutMapping("/{id}")
    public Insumo atualizar(@RequestHeader(value = "Authorization", required = false) String auth,
                            @PathVariable Long id, @RequestBody Insumo insumo) {
        authService.exigirDono(auth);
        if (!repository.existsById(id)) throw new NoSuchElementException("Item de estoque não encontrado");
        validar(insumo);
        insumo.setId(id);
        return repository.save(insumo);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@RequestHeader(value = "Authorization", required = false) String auth,
                                        @PathVariable Long id) {
        authService.exigirDono(auth);
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void validar(Insumo insumo) {
        if (insumo.getNome() == null || insumo.getNome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome do item.");
        }
        if (insumo.getQuantidade() == null || insumo.getQuantidade() < 0) {
            throw new IllegalArgumentException("Informe uma quantidade válida.");
        }
    }
}
