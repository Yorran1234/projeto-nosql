import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { API_URL } from "../services/api";
import "./FilmeDetalhe.css";

export default function FilmeDetalhe() {
  const { id } = useParams();
  const [filme, setFilme] = useState(null);
  const [relacionados, setRelacionados] = useState([]);
  const usuario = localStorage.getItem("usuarioNome") || "Visitante";

  useEffect(() => {
    async function load() {
      const ref = doc(db, "filmes", id);
      const snap = await getDoc(ref);
      setFilme({ id: snap.id, ...snap.data() });

      // Buscar relacionados via Neo4j
      try {
        const resp = await fetch(`${API_URL}/relacionados/${id}`);
        if (resp.ok) {
          setRelacionados(await resp.json());
        }
      } catch (err) {
        console.error("Erro ao buscar relacionados", err);
      }
    }
    load();
  }, [id]);

  if (!filme) return <p>Carregando...</p>;

  // 🟢 Função para transformar link em modo tela cheia sem interface
  function getFullscreenVideoUrl(url) {
    try {
      const u = new URL(url);
      let videoId = "";

      if (u.hostname.includes("youtu.be")) {
        videoId = u.pathname.slice(1);
      } else {
        videoId = u.searchParams.get("v");
      }

      return `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=0&modestbranding=1&fs=1&rel=0`;
    } catch {
      return url;
    }
  }

  // ❤️ Curtir
  async function curtir() {
    await fetch(`${API_URL}/curtir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: usuario, filmeId: filme.id })
    });
    alert("Filme curtido! ❤️");
  }

  // 🎬 Assistir -> registra no Neo4j + abre em tela cheia
  async function assistir() {
    await fetch(`${API_URL}/assistir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: usuario, filmeId: filme.id })
    });
  
    // Agora navega para a página interna de assistir
    window.location.href = `/assistir/${filme.id}`;
  }
  

  return (
    <div className="detalhe-container">
      <Link to="/home" className="voltar">⬅ Voltar</Link>

      <div className="detalhe-topo">
        <img src={filme.capaUrl} alt={filme.titulo} className="capa" />

        <div className="info">
          <h1>{filme.titulo} ({filme.ano})</h1>
          <p><strong>🎭 Gênero:</strong> {filme.genero}</p>
          <p className="sinopse">{filme.sinopse}</p>

          <div className="acoes">
            <button onClick={curtir}>❤️ Curtir</button>
            <button onClick={assistir}>▶ Assistir</button>
          </div>
        </div>
      </div>

      {/* 🔗 Filmes relacionados */}
      <h3>🔗 Filmes relacionados</h3>
      <div className="relacionados-row">
        {relacionados.map((r) => (
          <div key={r.id} className="relacionado-card">
            <img src={r.capaUrl || "https://via.placeholder.com/200"} alt={r.titulo} />
            <p>{r.titulo}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
