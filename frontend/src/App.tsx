import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export default function App() {
  const [email, setEmail] = useState("admin@glosazero.com");
  const [senha, setSenha] = useState("123456");
  const [erro, setErro] = useState("");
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

  if (usuario) {
    return (
      <main style={{ fontFamily: "system-ui", padding: 32 }}>
        <h1>GlosaZero</h1>
        <p>Bem-vindo, {usuario.nome} ({usuario.perfil})</p>
        <p>Painel de faturamento médico — em construção.</p>
        <button onClick={sair}>Sair</button>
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
