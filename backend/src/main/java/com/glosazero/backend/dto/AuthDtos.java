package com.glosazero.backend.dto;
import com.glosazero.backend.model.PerfilUsuario;
public class AuthDtos {
 public record LoginRequest(String email, String senha){}
 public record UsuarioResponse(Long id, String nome, String email, PerfilUsuario perfil){}
 public record LoginResponse(String token, UsuarioResponse usuario){}
}
