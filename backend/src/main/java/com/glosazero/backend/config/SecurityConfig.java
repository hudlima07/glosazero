package com.glosazero.backend.config;
import com.glosazero.backend.security.JwtAuthFilter;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import java.util.List;
@Configuration
public class SecurityConfig {
 private final JwtAuthFilter filter;
 public SecurityConfig(JwtAuthFilter filter){ this.filter=filter; }
 @Bean PasswordEncoder passwordEncoder(){ return new BCryptPasswordEncoder(); }
 @Bean CorsConfigurationSource cors(){
  CorsConfiguration c=new CorsConfiguration();
  c.setAllowedOriginPatterns(List.of("http://localhost:*","https://*.vercel.app"));
  c.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
  c.setAllowedHeaders(List.of("*")); c.setAllowCredentials(true);
  UrlBasedCorsConfigurationSource s=new UrlBasedCorsConfigurationSource(); s.registerCorsConfiguration("/**",c); return s;
 }
 @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
  http.csrf(csrf->csrf.disable()).cors(cors->cors.configurationSource(cors()))
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a.requestMatchers("/api/auth/**").permitAll().anyRequest().authenticated())
   .addFilterBefore(filter, UsernamePasswordAuthenticationFilter.class);
  return http.build();
 }
}
