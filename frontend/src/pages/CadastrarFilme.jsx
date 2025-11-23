import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom"; // ⬅ useNavigate adicionado
import { db } from "../services/firebase";
import { API_URL } from "../services/api";
import "./CadastrarFilme.css";

const GENEROS = [
  "Ação", "Animação", "Aventura", "Comédia", "Crime", "Documentário",
  "Drama", "Família", "Fantasia", "Ficção científica", "Guerra",
  "Mistério", "Romance", "Suspense", "Terror",
];

export default function CadastrarFilme() {
  const navigate = useNavigate(); // ⬅ para redirecionar

  const [form, setForm] = useState({
    titulo: "",
    ano: "",
    genero: "",
    sinopse: "",
    capaUrl: "",
    youtubeUrl: "",
    elenco: "",
  });
  const [msg, setMsg] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg("");

    try {
      const docRef = await addDoc(collection(db, "filmes"), {
        ...form,
        ano: Number(form.ano),
      });
      const id = docRef.id;

      await fetch(`${API_URL}/filmes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          titulo: form.titulo,
          genero: form.genero,
          atores: form.elenco.split(",").map((a) => a.trim()),
        }),
      });

      setMsg("Filme cadastrado com sucesso!");
      setTimeout(() => navigate("/home"), 1500); // ⬅ volta para a Home
    } catch (err) {
      console.error(err);
      setMsg("Erro ao cadastrar filme.");
    }
  }

  return (
    <div className="cadastrar-container">
      <header className="cadastrar-header">
        <Link to="/" className="logo-link">
          <h1 className="logo-cadastrar">TRAILERFLIX</h1>
        </Link>
      </header>

      <main className="cadastrar-body">
        <div className="cadastrar-form-container">
          <h1>Cadastrar Filme</h1>

          {/* Botão de voltar — sem alterar o restante */}
          <div style={{ marginBottom: "15px" }}>
            <Link to="/home" className="btn-voltar">⬅ Voltar para Home</Link>
          </div>

          <div className="step-indicator">
            <div className="step-item active">
              <div className="step-number">1</div>
              <div className="step-label">Dados do filme</div>
            </div>
            <div className="step-connector" />
            <div className="step-item">
              <div className="step-number">2</div>
              <div className="step-label">Confirmação</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-content">
            <div className="form-step">
              <input name="titulo" placeholder="Título" value={form.titulo} onChange={handleChange} required />
              <input name="ano" placeholder="Ano (ex: 2025)" value={form.ano} onChange={handleChange} required />

              <select name="genero" value={form.genero} onChange={handleChange} required>
                <option value="">Selecione o gênero</option>
                {GENEROS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>

              <textarea name="sinopse" placeholder="Sinopse" value={form.sinopse} onChange={handleChange} required />
              <input name="capaUrl" placeholder="URL da capa (pôster)" value={form.capaUrl} onChange={handleChange} required />
              <input name="youtubeUrl" placeholder="URL do trailer (YouTube)" value={form.youtubeUrl} onChange={handleChange} />
              <input name="elenco" placeholder="Elenco (separar por vírgula)" value={form.elenco} onChange={handleChange} />
            </div>

            <div className="form-navigation">
              <button type="submit" className="btn-primary">Salvar filme</button>
            </div>
          </form>

          {msg && <p className="form-msg">{msg}</p>}
        </div>
      </main>
    </div>
  );
}
