import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Entrada.css";

export default function Entrada() {
  const [nome, setNome] = useState("");
  const navigate = useNavigate();

  function entrar() {
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) return;

    // nome que aparece na tela
    localStorage.setItem("usuarioNome", nomeLimpo);

    // id canônico (sempre minúsculo) usado no Neo4j / API
    const userId = nomeLimpo.toLowerCase();
    localStorage.setItem("usuarioId", userId);

    navigate("/home");
  }

  return (
    <div className="entrada-container">
      <h1 className="logo">🎬 TrailerFlix</h1>
      <p className="subtitulo">Digite seu nome para continuar</p>
      <input
        className="entrada-input"
        placeholder="Seu nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
      />
      <button className="entrada-btn" onClick={entrar}>
        Entrar
      </button>
    </div>
  );
}
