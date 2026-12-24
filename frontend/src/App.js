import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
export default function App() {
    const [email, setEmail] = useState("admin@glosazero.com");
    const [senha, setSenha] = useState("123456");
    const [erro, setErro] = useState("");
    const [guias, setGuias] = useState([]);
    const [msg, setMsg] = useState("");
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
    useEffect(() => { if (usuario)
        carregarGuias(); }, [usuario]);
    async function carregarGuias() {
        const token = localStorage.getItem("glosazero_token");
        const res = await fetch(`${API_URL}/guias`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok)
            setGuias(await res.json());
    }
    async function importar(e) {
        const arquivo = e.target.files?.[0];
        if (!arquivo)
            return;
        const token = localStorage.getItem("glosazero_token");
        const form = new FormData();
        form.append("arquivo", arquivo);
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
        const totalFat = guias.reduce((a, g) => a + Number(g.valorFaturado || 0), 0);
        const totalGlo = guias.reduce((a, g) => a + Number(g.valorGlosado || 0), 0);
        const recebido = totalFat - totalGlo;
        const pct = totalFat ? (totalGlo / totalFat * 100) : 0;
        const porConvenio = {};
        guias.forEach(g => { porConvenio[g.convenio] = (porConvenio[g.convenio] || 0) + Number(g.valorFaturado || 0); });
        const maxConv = Math.max(1, ...Object.values(porConvenio));
        const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
        return (_jsxs("div", { children: [_jsxs("header", { className: "topo", children: [_jsxs("div", { className: "logo", children: ["Glosa", _jsx("span", { children: "Zero" })] }), _jsxs("div", { children: [usuario.nome, " (", usuario.perfil, ") ", _jsx("button", { onClick: sair, children: "Sair" })] })] }), _jsxs("main", { className: "conteudo", children: [_jsx("h1", { children: "Painel de faturamento" }), _jsx("p", { children: "Guias, glosas e prazos de recurso dos conv\u00EAnios." }), _jsxs("section", { className: "cards", children: [_jsxs("div", { className: "card", children: [_jsx("small", { children: "Total faturado" }), _jsx("strong", { className: "azul", children: brl(totalFat) })] }), _jsxs("div", { className: "card", children: [_jsx("small", { children: "Total glosado" }), _jsx("strong", { className: "vermelho", children: brl(totalGlo) })] }), _jsxs("div", { className: "card", children: [_jsx("small", { children: "A receber" }), _jsx("strong", { className: "verde", children: brl(recebido) })] }), _jsxs("div", { className: "card", children: [_jsx("small", { children: "% de glosa" }), _jsxs("strong", { className: "amarelo", children: [pct.toFixed(1), "%"] })] }), _jsxs("div", { className: "card", children: [_jsx("small", { children: "Guias" }), _jsx("strong", { children: guias.length })] })] }), _jsxs("section", { className: "painel", children: [_jsx("h2", { children: "Faturado por conv\u00EAnio" }), Object.entries(porConvenio).map(([nome, valor]) => (_jsxs("div", { className: "barra-linha", children: [_jsx("span", { children: nome }), _jsx("div", { className: "barra", children: _jsx("i", { style: { width: `${valor / maxConv * 100}%` } }) }), _jsx("b", { children: brl(valor) })] }, nome))), !guias.length && _jsx("p", { children: "Nenhuma guia ainda. Crie os exemplos ou importe um CSV." })] }), _jsxs("section", { className: "painel", children: [_jsx("h2", { children: "Importar guias (CSV)" }), _jsx("p", { children: "Modelo: numeroGuia;convenio;paciente;dataAtendimento;valorFaturado;valorGlosado;motivoGlosa" }), _jsxs("div", { className: "acoes", children: [_jsx("input", { type: "file", accept: ".csv", onChange: importar }), _jsx("button", { onClick: exemplo, children: "Criar exemplos (Bradesco, Amil, STF Sa\u00FAde, ProSer)" }), _jsx("button", { onClick: carregarGuias, children: "Atualizar" })] }), msg && _jsx("p", { children: msg })] }), _jsxs("section", { className: "painel", children: [_jsx("h2", { children: "Guias" }), _jsxs("table", { children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Guia" }), _jsx("th", { children: "Conv\u00EAnio" }), _jsx("th", { children: "Paciente" }), _jsx("th", { children: "Faturado" }), _jsx("th", { children: "Glosado" }), _jsx("th", { children: "Motivo" }), _jsx("th", { children: "Status" })] }) }), _jsx("tbody", { children: guias.map(g => (_jsxs("tr", { children: [_jsx("td", { children: g.numeroGuia }), _jsx("td", { children: g.convenio }), _jsx("td", { children: g.paciente }), _jsx("td", { children: brl(Number(g.valorFaturado)) }), _jsx("td", { children: brl(Number(g.valorGlosado)) }), _jsx("td", { children: g.motivoGlosa }), _jsx("td", { children: _jsx("span", { className: `selo ${String(g.status).toLowerCase()}`, children: g.status }) })] }, g.id))) })] })] })] })] }));
    }
    return (_jsx("main", { className: "login", children: _jsxs("form", { onSubmit: entrar, children: [_jsxs("h1", { className: "logo", children: ["Glosa", _jsx("span", { children: "Zero" })] }), _jsx("p", { children: "Entre com sua conta para acessar o painel." }), _jsx("input", { value: email, onChange: (e) => setEmail(e.target.value), placeholder: "E-mail" }), _jsx("input", { type: "password", value: senha, onChange: (e) => setSenha(e.target.value), placeholder: "Senha" }), erro && _jsx("span", { style: { color: "red" }, children: erro }), _jsx("button", { type: "submit", children: "Entrar" })] }) }));
}
