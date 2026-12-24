package com.glosazero.backend.model;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
@Entity @Table(name="guias")
public class Guia {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String numeroGuia; private String convenio; private String paciente;
 private LocalDate dataAtendimento; private BigDecimal valorFaturado;
 private BigDecimal valorGlosado; private String motivoGlosa; private String status;
 public Guia(){}
 public Long getId(){return id;} public String getNumeroGuia(){return numeroGuia;} public void setNumeroGuia(String v){numeroGuia=v;}
 public String getConvenio(){return convenio;} public void setConvenio(String v){convenio=v;}
 public String getPaciente(){return paciente;} public void setPaciente(String v){paciente=v;}
 public LocalDate getDataAtendimento(){return dataAtendimento;} public void setDataAtendimento(LocalDate v){dataAtendimento=v;}
 public BigDecimal getValorFaturado(){return valorFaturado;} public void setValorFaturado(BigDecimal v){valorFaturado=v;}
 public BigDecimal getValorGlosado(){return valorGlosado;} public void setValorGlosado(BigDecimal v){valorGlosado=v;}
 public String getMotivoGlosa(){return motivoGlosa;} public void setMotivoGlosa(String v){motivoGlosa=v;}
 public String getStatus(){return status;} public void setStatus(String v){status=v;}
}
