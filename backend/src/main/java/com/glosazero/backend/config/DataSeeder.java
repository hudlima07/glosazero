package com.glosazero.backend.config;
import com.glosazero.backend.model.*;
import com.glosazero.backend.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration
public class DataSeeder {
 @Bean CommandLineRunner seed(UsuarioRepository repo, PasswordEncoder encoder){
  return args->{
   if(repo.count()==0){
    repo.save(Usuario.builder().nome("Administrador").email("admin@glosazero.com").senha(encoder.encode("123456")).perfil(PerfilUsuario.ADMIN).build());
    repo.save(Usuario.builder().nome("Faturista").email("faturista@glosazero.com").senha(encoder.encode("123456")).perfil(PerfilUsuario.FATURISTA).build());
   }
  };
 }
}
