import { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { API_URL } from "../services/api";

export default function CadastrarFilme() {
  const [form, setForm] = useState({
    titulo: "",
    ano: "",
    genero: "",
    sinopse: "",
    capaUrl: "",
    youtubeUrl: "",
    elenco: "", // <- campo texto com os atores separados por vírgula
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

      // Enviar para Neo4j
      await fetch(`${API_URL}/filmes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          titulo: form.titulo,
          genero: form.genero,
          atores: form.elenco.split(",").map(a => a.trim()), // transforma string em array
        }),
      });

      setMsg("Filme cadastrado com sucesso!");
    } catch (err) {
      console.error(err);
      setMsg("Erro ao cadastrar filme.");
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1>Cadastrar Filme</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input name="titulo" placeholder="Título" value={form.titulo} onChange={handleChange} required />
        <input name="ano" placeholder="Ano" value={form.ano} onChange={handleChange} required />
        <input name="genero" placeholder="Gênero (ex: Ação)" value={form.genero} onChange={handleChange} required />
        <textarea name="sinopse" placeholder="Sinopse" value={form.sinopse} onChange={handleChange} required />
        <input name="capaUrl" placeholder="URL da capa" value={form.capaUrl} onChange={handleChange} required />
        <input name="youtubeUrl" placeholder="URL do trailer" value={form.youtubeUrl} onChange={handleChange} />

        {/* 🎭 Novo campo elenco */}
        <input
          name="elenco"
          placeholder="Elenco (separar por vírgula) Ex: Robert Downey Jr, Chris Evans"
          value={form.elenco}
          onChange={handleChange}
        />

        <button type="submit">Salvar</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
