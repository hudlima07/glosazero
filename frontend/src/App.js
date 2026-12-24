import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
export default function App() {
    const [email, setEmail] = useState("admin@glosazero.com");
    const [senha, setSenha] = useState("123456");
    const [erro, setErro] = useState("");
    const [usuario, setUsuario] = useState(() => {
        const salvo = localStorage.getItem("glosazero_usuario");
        return salvo ? JSON.parse(salvo) : null;
    });
    async function entrar(e) {
        e.preventDefault();
        setErro("");
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, senha }),
            });
            if (!res.ok)
                throw new Error("E-mail ou senha inválidos");
            const dados = await res.json();
            localStorage.setItem("glosazero_token", dados.token);
            localStorage.setItem("glosazero_usuario", JSON.stringify(dados.usuario));
            setUsuario(dados.usuario);
        }
        catch (err) {
            setErro(err.message || "Erro ao entrar");
        }
    }
    function sair() {
        localStorage.removeItem("glosazero_token");
        localStorage.removeItem("glosazero_usuario");
        setUsuario(null);
    }
    if (usuario) {
        return (_jsxs("main", { style: { fontFamily: "system-ui", padding: 32 }, children: [_jsx("h1", { children: "GlosaZero" }), _jsxs("p", { children: ["Bem-vindo, ", usuario.nome, " (", usuario.perfil, ")"] }), _jsx("p", { children: "Painel de faturamento m\u00E9dico \u2014 em constru\u00E7\u00E3o." }), _jsx("button", { onClick: sair, children: "Sair" })] }));
    }
    return (_jsx("main", { style: { fontFamily: "system-ui", display: "grid", placeItems: "center", minHeight: "100vh" }, children: _jsxs("form", { onSubmit: entrar, style: { width: 320, display: "grid", gap: 12 }, children: [_jsx("h1", { children: "GlosaZero" }), _jsx("p", { children: "Entre com sua conta para acessar o painel." }), _jsx("input", { value: email, onChange: (e) => setEmail(e.target.value), placeholder: "E-mail" }), _jsx("input", { type: "password", value: senha, onChange: (e) => setSenha(e.target.value), placeholder: "Senha" }), erro && _jsx("span", { style: { color: "red" }, children: erro }), _jsx("button", { type: "submit", children: "Entrar" })] }) }));
}
