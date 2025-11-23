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
          const relacionadosNeo4j = await resp.json();

          // Buscar os dados completos (inclusive capaUrl) no Firestore
          const filmesCompletos = await Promise.all(
            relacionadosNeo4j.map(async (f) => {
              try {
                const ref = doc(db, "filmes", f.id);
                const snap = await getDoc(ref);
                if (snap.exists()) {
                  return { id: snap.id, ...snap.data() };
                }
                return null;
              } catch {
                return null;
              }
            })
          );
          
          setRelacionados(filmesCompletos.filter(Boolean));
          
        }
      } catch (err) {
        console.error("Erro ao buscar relacionados", err);
      }
    }
    load();
  }, [id]);

  if (!filme) return <p>Carregando...</p>;

  // ❤️ Curtir
  async function curtir() {
    await fetch(`${API_URL}/curtir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: usuario, filmeId: filme.id }),
    });
    alert("Filme curtido! ❤️");
  }

  // 🎬 Assistir -> registra no Neo4j + abre em tela interna
  async function assistir() {
    await fetch(`${API_URL}/assistir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: usuario, filmeId: filme.id }),
    });

    window.location.href = `/assistir/${filme.id}`;
  }

  return (
    <div
      className="detalhe-container"
      style={{ backgroundImage: `url(${filme.capaUrl})` }}
    >
      <div className="detalhe-overlay">
        <Link to="/home" className="voltar">
          ⬅ Voltar
        </Link>

        <div className="detalhe-hero">
          {/* Se quiser manter o pôster, deixei aqui menor, tipo Netflix */}
          <div className="capa-wrapper">
            <img src={filme.capaUrl} alt={filme.titulo} className="capa" />
          </div>

          <div className="info">
            <h1 className="titulo">
              {filme.titulo}
            </h1>

            <div className="meta-row">
              {filme.ano && <span className="meta-pill">{filme.ano}</span>}
              {filme.genero && (
                <span className="meta-pill">{filme.genero}</span>
              )}
            </div>

            <p className="sinopse">{filme.sinopse}</p>

            {filme.elenco && (
              <p className="meta-text">
                <span className="meta-label">Elenco:</span> {filme.elenco}
              </p>
            )}

            <div className="acoes">
              {/* só 2 botões, mesma lógica */}
              <button onClick={assistir} className="btn-assistir">
                ▶ Assistir
              </button>
              <button onClick={curtir} className="btn-curtir">
                ❤️ Curtir
              </button>
            </div>
          </div>
        </div>

        {/* Filmes relacionados (carrossel horizontal) */}
        {relacionados.length > 0 && (
          <section className="relacionados-section">
            <h3 className="categoria-titulo">Filmes relacionados</h3>
            <div className="relacionados-row">
              {relacionados.map((r) => (
                <Link
                  key={r.id}
                  to={`/filme/${r.id}`}
                  className="relacionado-card"
                >
                  <img
                    src={r.capaUrl || "https://via.placeholder.com/200"}
                    alt={r.titulo}
                  />
                  <p className="relacionado-titulo">{r.titulo}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
