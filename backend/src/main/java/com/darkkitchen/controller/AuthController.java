package com.darkkitchen.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.darkkitchen.dto.AuthResponse;
import com.darkkitchen.dto.CadastroRequest;
import com.darkkitchen.dto.LoginRequest;
import com.darkkitchen.model.Usuario;
import com.darkkitchen.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/cadastro")
    public AuthResponse cadastrar(@RequestBody CadastroRequest req) {
        Usuario u = service.cadastrar(req.nome(), req.email(), req.senha(), req.cargo());
        return new AuthResponse(u.getToken(), u);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest req) {
        Usuario u = service.login(req.email(), req.senha());
        return new AuthResponse(u.getToken(), u);
    }

    /** Usado pelo guard do Angular para saber quem está logado. */
    @GetMapping("/me")
    public Usuario me(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return service.usuarioDoToken(authorization);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        service.logout(authorization);
        return ResponseEntity.noContent().build();
    }
}
