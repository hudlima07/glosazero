package com.glosazero.backend.controller;
import com.glosazero.backend.model.Guia;
import com.glosazero.backend.repository.GuiaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader; import java.io.InputStreamReader; import java.math.BigDecimal;
import java.nio.charset.StandardCharsets; import java.time.LocalDate; import java.time.format.DateTimeFormatter;
import java.util.*;
@RestController @RequestMapping("/api/guias") @CrossOrigin(origins="*")
public class GuiaController {
 private final GuiaRepository repo;
 public GuiaController(GuiaRepository repo){this.repo=repo;}
 @GetMapping public List<Guia> listar(){return repo.findAll();}
 @PostMapping("/importar") public ResponseEntity<?> importar(@RequestParam("arquivo") MultipartFile arquivo) throws Exception {
  List<Guia> salvas=new ArrayList<>(); List<String> erros=new ArrayList<>();
  try(BufferedReader br=new BufferedReader(new InputStreamReader(arquivo.getInputStream(),StandardCharsets.UTF_8))){
   String linha; int n=0;
   while((linha=br.readLine())!=null){ n++; if(n==1) continue; if(linha.isBlank()) continue;
    try{
     String[] c=linha.split(";");
     Guia g=new Guia();
     g.setNumeroGuia(c[0].trim()); g.setConvenio(c[1].trim()); g.setPaciente(c[2].trim());
     g.setDataAtendimento(LocalDate.parse(c[3].trim(),DateTimeFormatter.ofPattern("dd/MM/yyyy")));
     g.setValorFaturado(new BigDecimal(c[4].trim().replace(".","").replace(",",".")));
     g.setValorGlosado(c.length>5&&!c[5].isBlank()?new BigDecimal(c[5].trim().replace(".","").replace(",",".")):BigDecimal.ZERO);
     g.setMotivoGlosa(c.length>6?c[6].trim():"");
     g.setStatus(g.getValorGlosado().signum()>0?"GLOSADA":"FATURADA");
     salvas.add(repo.save(g));
    }catch(Exception e){ erros.add("Linha "+n+": "+e.getMessage()); }
   }
  }
  return ResponseEntity.ok(Map.of("importadas",salvas.size(),"erros",erros));
 }
 @PostMapping("/exemplo") public ResponseEntity<?> exemplo(){
  String[][] dados={
   {"1001","Bradesco Saúde","Paciente Exemplo 1","1200.00","150.00","Falta de autorização"},
   {"1002","Amil","Paciente Exemplo 2","850.00","0",""},
   {"1003","STF Saúde","Paciente Exemplo 3","2300.00","400.00","Código TUSS divergente"},
   {"1004","ProSer","Paciente Exemplo 4","640.00","80.00","Guia sem assinatura"}};
  for(String[] d:dados){ Guia g=new Guia(); g.setNumeroGuia(d[0]); g.setConvenio(d[1]); g.setPaciente(d[2]);
   g.setDataAtendimento(LocalDate.now()); g.setValorFaturado(new BigDecimal(d[3]));
   g.setValorGlosado(new BigDecimal(d[4])); g.setMotivoGlosa(d[5]);
   g.setStatus(g.getValorGlosado().signum()>0?"GLOSADA":"FATURADA"); repo.save(g); }
  return ResponseEntity.ok(Map.of("importadas",dados.length));
 }
}
