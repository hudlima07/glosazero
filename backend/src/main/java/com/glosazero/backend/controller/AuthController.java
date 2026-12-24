package com.glosazero.backend.controller;
import com.glosazero.backend.dto.AuthDtos.*;
import com.glosazero.backend.repository.UsuarioRepository;
import com.glosazero.backend.security.JwtService;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final UsuarioRepository repo; private final PasswordEncoder encoder; private final JwtService jwt;
 public AuthController(UsuarioRepository repo, PasswordEncoder encoder, JwtService jwt){ this.repo=repo; this.encoder=encoder; this.jwt=jwt; }
 @PostMapping("/login")
 public ResponseEntity<?> login(@RequestBody LoginRequest req){
  var u=repo.findByEmail(req.email());
  if(u.isEmpty() || !encoder.matches(req.senha(), u.get().getSenha()))
   return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("erro","E-mail ou senha inválidos"));
  var usuario=u.get();
  return ResponseEntity.ok(new LoginResponse(jwt.gerarToken(usuario.getEmail()),
   new UsuarioResponse(usuario.getId(), usuario.getNome(), usuario.getEmail(), usuario.getPerfil())));
 }
}
