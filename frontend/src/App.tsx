import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export default function App() {
  const [email, setEmail] = useState("admin@glosazero.com");
  const [senha, setSenha] = useState("123456");
  const [erro, setErro] = useState("");
  const [guias, setGuias] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [usuario, setUsuario] = useState<any>(() => {
    const salvo = localStorage.getItem("glosazero_usuario");
    return salvo ? JSON.parse(salvo) : null;
  });

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      if (!res.ok) throw new Error("E-mail ou senha inválidos");
      const dados = await res.json();
      localStorage.setItem("glosazero_token", dados.token);
      localStorage.setItem("glosazero_usuario", JSON.stringify(dados.usuario));
      setUsuario(dados.usuario);
    } catch (err: any) {
      setErro(err.message || "Erro ao entrar");
    }
  }

  function sair() {
    localStorage.removeItem("glosazero_token");
    localStorage.removeItem("glosazero_usuario");
    setUsuario(null);
  }

  useEffect(()=>{ if(usuario) carregarGuias(); },[usuario]);
  async function carregarGuias() {
    const token = localStorage.getItem("glosazero_token");
    const res = await fetch(`${API_URL}/guias`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setGuias(await res.json());
  }
  async function importar(e: any) {
    const arquivo = e.target.files?.[0]; if (!arquivo) return;
    const token = localStorage.getItem("glosazero_token");
    const form = new FormData(); form.append("arquivo", arquivo);
    const res = await fetch(`${API_URL}/guias/importar`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
    const dados = await res.json();
    setMsg(`${dados.importadas} guias importadas` + (dados.erros?.length ? ` — erros: ${dados.erros.join("; ")}` : ""));
    carregarGuias();
  }
  async function exemplo() {
    const token = localStorage.getItem("glosazero_token");
    await fetch(`${API_URL}/guias/exemplo`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    setMsg("Guias de exemplo criadas: Bradesco Saúde, Amil, STF Saúde e ProSer");
    carregarGuias();
  }
  if (usuario) {
    const totalFat = guias.reduce((a,g)=>a+Number(g.valorFaturado||0),0);
    const totalGlo = guias.reduce((a,g)=>a+Number(g.valorGlosado||0),0);
    const recebido = totalFat - totalGlo;
    const pct = totalFat ? (totalGlo/totalFat*100) : 0;
    const porConvenio: Record<string,number> = {};
    guias.forEach(g=>{ porConvenio[g.convenio]=(porConvenio[g.convenio]||0)+Number(g.valorFaturado||0); });
    const maxConv = Math.max(1,...Object.values(porConvenio));
    const brl = (v:number)=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
    return (
      <div>
        <header className="topo"><div className="logo">Glosa<span>Zero</span></div>
        <div>{usuario.nome} ({usuario.perfil}) <button onClick={sair}>Sair</button></div></header>
        <main className="conteudo">
          <h1>Painel de faturamento</h1>
          <p>Guias, glosas e prazos de recurso dos convênios.</p>
          <section className="cards">
            <div className="card"><small>Total faturado</small><strong className="azul">{brl(totalFat)}</strong></div>
            <div className="card"><small>Total glosado</small><strong className="vermelho">{brl(totalGlo)}</strong></div>
            <div className="card"><small>A receber</small><strong className="verde">{brl(recebido)}</strong></div>
            <div className="card"><small>% de glosa</small><strong className="amarelo">{pct.toFixed(1)}%</strong></div>
            <div className="card"><small>Guias</small><strong>{guias.length}</strong></div>
          </section>
          <section className="painel"><h2>Faturado por convênio</h2>
            {Object.entries(porConvenio).map(([nome,valor])=>(
              <div className="barra-linha" key={nome}><span>{nome}</span><div className="barra"><i style={{width:`${valor/maxConv*100}%`}}/></div><b>{brl(valor)}</b></div>
            ))}
            {!guias.length && <p>Nenhuma guia ainda. Crie os exemplos ou importe um CSV.</p>}
          </section>
          <section className="painel"><h2>Importar guias (CSV)</h2>
            <p>Modelo: numeroGuia;convenio;paciente;dataAtendimento;valorFaturado;valorGlosado;motivoGlosa</p>
            <div className="acoes">
              <input type="file" accept=".csv" onChange={importar} />
              <button onClick={exemplo}>Criar exemplos (Bradesco, Amil, STF Saúde, ProSer)</button>
              <button onClick={carregarGuias}>Atualizar</button>
            </div>
            {msg && <p>{msg}</p>}
          </section>
          <section className="painel"><h2>Guias</h2>
            <table><thead><tr><th>Guia</th><th>Convênio</th><th>Paciente</th><th>Faturado</th><th>Glosado</th><th>Motivo</th><th>Status</th></tr></thead>
            <tbody>{guias.map(g=>(<tr key={g.id}><td>{g.numeroGuia}</td><td>{g.convenio}</td><td>{g.paciente}</td><td>{brl(Number(g.valorFaturado))}</td><td>{brl(Number(g.valorGlosado))}</td><td>{g.motivoGlosa}</td><td><span className={`selo ${String(g.status).toLowerCase()}`}>{g.status}</span></td></tr>))}</tbody></table>
          </section>
        </main>
      </div>
    );
  }
  return (
    <main className="login">
      <form onSubmit={entrar}>
        <h1 className="logo">Glosa<span>Zero</span></h1>
        <p>Entre com sua conta para acessar o painel.</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" />
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" />
        {erro && <span style={{ color: "red" }}>{erro}</span>}
        <button type="submit">Entrar</button>
      </form>
    </main>
  );
}
