import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { API_URL } from "../services/api";
import "./Assistir.css";

export default function Assistir() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [filme, setFilme] = useState(null);
  const usuario = localStorage.getItem("usuarioNome") || "Visitante";

  useEffect(() => {
    async function load() {
      const ref = doc(db, "filmes", id);
      const snap = await getDoc(ref);
      setFilme({ id: snap.id, ...snap.data() });

      // Registrar no Neo4j
      await fetch(`${API_URL}/assistir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: usuario, filmeId: id }),
      });
    }
    load();
  }, [id, usuario]);

  if (!filme) return <p>Carregando...</p>;

  // Gera link limpo e oculto do YouTube
  function toCleanEmbed(url) {
    try {
      const u = new URL(url);
      const videoId = u.hostname.includes("youtu.be")
        ? u.pathname.slice(1)
        : u.searchParams.get("v");

      return `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1&modestbranding=1&rel=0&showinfo=0&fs=1`;
    } catch {
      return url;
    }
  }

  return (
    <div className="assistir-container">
      <button className="btn-voltar" onClick={() => navigate(-1)}>⬅ Voltar</button>

      <iframe
        className="video-fullscreen"
        src={toCleanEmbed(filme.youtubeUrl)}
        title={filme.titulo}
        allow="autoplay; fullscreen"
        allowFullScreen
      ></iframe>
    </div>
  );
}
