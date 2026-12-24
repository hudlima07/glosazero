import { useState } from "react";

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
    return (
      <main style={{ fontFamily: "system-ui", padding: 32 }}>
        <h1>GlosaZero</h1>
        <p>Bem-vindo, {usuario.nome} ({usuario.perfil}) <button onClick={sair}>Sair</button></p>
        <h2>Importar guias (CSV)</h2>
        <p>Modelo: numeroGuia;convenio;paciente;dataAtendimento;valorFaturado;valorGlosado;motivoGlosa</p>
        <input type="file" accept=".csv" onChange={importar} />
        <button onClick={exemplo}>Criar exemplos (Bradesco, Amil, STF Saúde, ProSer)</button>
        <button onClick={carregarGuias}>Atualizar lista</button>
        {msg && <p>{msg}</p>}
        <p><b>{guias.length} guias</b> — Faturado: R$ {totalFat.toFixed(2)} — Glosado: R$ {totalGlo.toFixed(2)}</p>
        <table border={1} cellPadding={6}><thead><tr><th>Guia</th><th>Convênio</th><th>Paciente</th><th>Faturado</th><th>Glosado</th><th>Motivo</th><th>Status</th></tr></thead>
        <tbody>{guias.map(g=>(<tr key={g.id}><td>{g.numeroGuia}</td><td>{g.convenio}</td><td>{g.paciente}</td><td>{g.valorFaturado}</td><td>{g.valorGlosado}</td><td>{g.motivoGlosa}</td><td>{g.status}</td></tr>))}</tbody></table>
      </main>
    );
  }

  return (
    <main style={{ fontFamily: "system-ui", display: "grid", placeItems: "center", minHeight: "100vh" }}>
      <form onSubmit={entrar} style={{ width: 320, display: "grid", gap: 12 }}>
        <h1>GlosaZero</h1>
        <p>Entre com sua conta para acessar o painel.</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" />
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" />
        {erro && <span style={{ color: "red" }}>{erro}</span>}
        <button type="submit">Entrar</button>
      </form>
    </main>
  );
}
