package com.darkkitchen.service;

import java.util.Set;
import java.util.UUID;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.darkkitchen.config.NaoAutorizadoException;
import com.darkkitchen.model.Usuario;
import com.darkkitchen.repository.UsuarioRepository;

/** Cadastro e login (substitui o Firebase Auth). */
@Service
public class AuthService {

    private static final Set<String> CARGOS = Set.of("dono", "cliente", "cozinha", "entregador");

    private final UsuarioRepository repository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UsuarioRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Usuario cadastrar(String nome, String email, String senha, String cargo) {
        if (email == null || email.isBlank() || senha == null || senha.length() < 6) {
            throw new IllegalArgumentException("Informe um e-mail e uma senha com pelo menos 6 caracteres.");
        }
        if (repository.existsByEmailIgnoreCase(email.trim())) {
            throw new IllegalStateException("Já existe um usuário com este e-mail.");
        }
        String cargoFinal = cargo != null && CARGOS.contains(cargo) ? cargo : "cliente";

        Usuario u = new Usuario();
        u.setNome(nome);
        u.setEmail(email.trim().toLowerCase());
        u.setSenhaHash(encoder.encode(senha));
        u.setCargo(cargoFinal);
        u.setToken(UUID.randomUUID().toString());
        return repository.save(u);
    }

    @Transactional
    public Usuario login(String email, String senha) {
        Usuario u = repository.findByEmailIgnoreCase(email != null ? email.trim() : "")
                .orElseThrow(() -> new NaoAutorizadoException("E-mail ou senha inválidos."));
        if (senha == null || !encoder.matches(senha, u.getSenhaHash())) {
            throw new NaoAutorizadoException("E-mail ou senha inválidos.");
        }
        u.setToken(UUID.randomUUID().toString());
        return repository.save(u);
    }

    /** Lê o cabeçalho "Authorization: Bearer <token>" e devolve o usuário logado. */
    public Usuario usuarioDoToken(String authorization) {
        String token = authorization != null && authorization.startsWith("Bearer ")
                ? authorization.substring(7).trim() : null;
        if (token == null || token.isEmpty()) {
            throw new NaoAutorizadoException("Faça login para continuar.");
        }
        return repository.findByToken(token)
                .orElseThrow(() -> new NaoAutorizadoException("Sessão expirada. Faça login novamente."));
    }

    /** Garante que quem chamou é o dono (usado nas rotas de gestão). */
    public Usuario exigirDono(String authorization) {
        Usuario u = usuarioDoToken(authorization);
        if (!"dono".equals(u.getCargo())) {
            throw new NaoAutorizadoException("Apenas o dono pode fazer esta operação.");
        }
        return u;
    }

    @Transactional
    public void logout(String authorization) {
        try {
            Usuario u = usuarioDoToken(authorization);
            u.setToken(null);
            repository.save(u);
        } catch (NaoAutorizadoException ignorado) {
            // já estava deslogado
        }
    }
}
