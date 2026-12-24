package com.glosazero.backend.security;
import com.glosazero.backend.repository.UsuarioRepository;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
 private final JwtService jwt; private final UsuarioRepository repo;
 public JwtAuthFilter(JwtService jwt, UsuarioRepository repo){ this.jwt=jwt; this.repo=repo; }
 protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
  String h=req.getHeader("Authorization");
  if(h!=null && h.startsWith("Bearer ")){
   try{ String email=jwt.extrairEmail(h.substring(7));
    repo.findByEmail(email).ifPresent(u->{
     var auth=new UsernamePasswordAuthenticationToken(u.getEmail(), null, List.of(new SimpleGrantedAuthority("ROLE_"+u.getPerfil().name())));
     SecurityContextHolder.getContext().setAuthentication(auth);
    });
   }catch(Exception ignored){}
  }
  chain.doFilter(req,res);
 }
}
