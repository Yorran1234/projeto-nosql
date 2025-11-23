import { useEffect, useMemo, useState, useRef } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";
import { Link } from "react-router-dom";
import { API_URL } from "../services/api";
import "./Home.css";

export default function Home() {
  const [filmes, setFilmes] = useState([]);
  const [recsGenero, setRecsGenero] = useState([]); // [{ genero, filmes: [{id,titulo}] }]
  const [recsAtor, setRecsAtor] = useState([]);     // [{ ator, filmes: [{id,titulo}] }]
  const [atorSelecionado, setAtorSelecionado] = useState(""); // apenas p/ filtrar visualmente

  const nome = localStorage.getItem("usuarioNome") || "Visitante";
  const userId = localStorage.getItem("usuarioId") || "visitante";

  // ref para linha de "Todos os filmes"
  const todosRowRef = useRef(null);

  function scrollTodosRight() {
    if (todosRowRef.current) {
      todosRowRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  }

  // Mapa id -> filme (pra cruzar IDs que vêm do Neo4j com dados do Firestore)
  const filmesMap = useMemo(
    () => Object.fromEntries(filmes.map((f) => [f.id, f])),
    [filmes]
  );

  useEffect(() => {
    async function carregarFilmes() {
      const colRef = collection(db, "filmes");
      const snap = await getDocs(colRef);
      setFilmes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }

    async function carregarRecomendacoes() {
      // se ainda está como visitante, não busca recomendação
      if (!userId || userId === "visitante") return;

      try {
        const resp = await fetch(
          `${API_URL}/recomendacoes/${encodeURIComponent(userId)}`
        );
        if (!resp.ok) return;

        const dados = await resp.json();
        setRecsGenero(dados.porGenero || []);
        setRecsAtor(dados.porAtor || []);
      } catch (err) {
        console.error("Erro ao buscar recomendações:", err);
      }
    }

    carregarFilmes();
    carregarRecomendacoes();
  }, [userId]);

  const destaque = filmes[0];

  // Monta a linha de cards a partir dos ids recomendados (Neo4j)
  function renderRowFromRecs(recsFilmes) {
    return (
      <div className="filmes-row">
        {recsFilmes
          .map((rf) => filmesMap[rf.id])
          .filter(Boolean)
          .map((f) => (
            <Link key={f.id} to={`/filme/${f.id}`} className="filme-card">
              <div className="filme-thumb">
                <img src={f.capaUrl} alt={f.titulo} />
              </div>
              <div className="filme-card-title">{f.titulo}</div>
            </Link>
          ))}
      </div>
    );
  }

  // ator ativo para filtrar visualmente (sem mudar dados originais)
  const atorAtivo =
    recsAtor.find((g) => g.ator === atorSelecionado) ||
    (recsAtor.length > 0 ? recsAtor[0] : null);

  return (
    <div className="home-container">
      {/* NAVBAR ESTILO NETFLIX */}
      <header className="navbar">
        <div className="navbar-left">
          <div className="logo">TRAILERFLIX</div>
          <nav className="navbar-menu">
            <span className="navbar-link ativo">Início</span>
            <span className="navbar-link">Filmes</span>
            <span className="navbar-link">Minha lista</span>
          </nav>
        </div>
        <div className="navbar-right">
          <span className="navbar-user-name">{nome}</span>
          <Link to="/cadastrar" className="btn-navbar">
            Cadastrar Filme
          </Link>
        </div>
      </header>

      {/* BANNER DESTAQUE */}
      {destaque && (
        <div
          className="destaque-banner"
          style={{ backgroundImage: `url(${destaque.capaUrl})` }}
        >
          <div className="destaque-overlay" />
          <div className="destaque-content">
            <h2 className="destaque-label">Filme em destaque</h2>
            <h1 className="destaque-titulo">{destaque.titulo}</h1>
            <p className="destaque-sinopse">
              {destaque.sinopse?.substring(0, 260)}...
            </p>
            <div className="destaque-buttons">
              <Link to={`/filme/${destaque.id}`} className="btn btn-primary">
                ▶ Assistir
              </Link>
              <Link to={`/filme/${destaque.id}`} className="btn btn-secondary">
                ℹ Mais informações
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* SAUDAÇÃO ABAIXO DO BANNER */}
      <section className="saudacao">
        <h2 className="ola">Bem-vindo, {nome}</h2>
        <p className="subola">
          Escolha um filme para começar a maratonar hoje.
        </p>
      </section>

      {/* 🔼 TODOS OS FILMES – EM ESTILO DE FILEIRA */}
      <section className="secao">
        <h3 className="secao-titulo">Em alta</h3>
        <div className="todos-filmes-wrapper">
          <div className="filmes-row" ref={todosRowRef}>
            {filmes.map((f) => (
              <Link key={f.id} to={`/filme/${f.id}`} className="filme-card">
                <div className="filme-thumb">
                  <img src={f.capaUrl} alt={f.titulo} />
                </div>
                <div className="filme-card-title">{f.titulo}</div>
              </Link>
            ))}
          </div>

          {/* setinha no canto direito */}
          {filmes.length > 0 && (
            <button
              type="button"
              className="seta-direita-todos"
              onClick={scrollTodosRight}
            >
              ❯
            </button>
          )}
        </div>
      </section>

      {/* RECOMENDAÇÕES POR GÊNERO */}
      {recsGenero.length > 0 && (
        <section className="secao">
          <h3 className="secao-titulo">Baseado no que você assistiu</h3>
          {recsGenero.map((grupo) => (
            <div key={grupo.genero} className="secao-bloco">
              <h4 className="secao-subtitulo">
                Você gosta de filmes de {grupo.genero}
              </h4>
              {renderRowFromRecs(grupo.filmes)}
            </div>
          ))}
        </section>
      )}

      {/* RECOMENDAÇÕES POR ATOR COM SELECT */}
      {recsAtor.length > 0 && (
        <section className="secao">
          <div className="secao-header">
            <h3 className="secao-titulo">Porque você gosta desses atores</h3>
            <div className="ator-select-wrapper">
              <span>Escolha o ator:</span>
              <select
                value={atorAtivo ? atorAtivo.ator : ""}
                onChange={(e) => setAtorSelecionado(e.target.value)}
              >
                {recsAtor.map((grupo) => (
                  <option key={grupo.ator} value={grupo.ator}>
                    {grupo.ator}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {atorAtivo && (
            <div key={atorAtivo.ator} className="secao-bloco">
              <h4 className="secao-subtitulo">
                Mais filmes com {atorAtivo.ator}
              </h4>
              {renderRowFromRecs(atorAtivo.filmes)}
            </div>
          )}
        </section>
      )}

      {/* SEM RECOMENDAÇÃO AINDA */}
      {recsGenero.length === 0 && recsAtor.length === 0 && (
        <section className="secao sem-recs">
          <h3 className="secao-titulo">Comece a assistir</h3>
          <p className="secao-texto">
            Assim que você assistir ou curtir alguns filmes, nós mostraremos
            recomendações personalizadas aqui.
          </p>
        </section>
      )}
    </div>
  );
}
