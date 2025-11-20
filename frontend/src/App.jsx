import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Entrada from "./pages/Entrada";     // ⬅ nova página
import Home from "./pages/Home";
import FilmeDetalhe from "./pages/FilmeDetalhe";
import Assistir from "./pages/Assistir";
import CadastrarFilme from "./pages/CadastrarFilme";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Tela inicial: pede o nome do usuário */}
        <Route path="/" element={<Entrada />} />

        {/* Página principal (Netflix-style) */}
        <Route path="/home" element={<Home />} />

        {/* Detalhes do filme */}
        <Route path="/filme/:id" element={<FilmeDetalhe />} />

        <Route path="/assistir/:id" element={<Assistir />} />
        
        {/* Cadastro de filme */}
        <Route path="/cadastrar" element={<CadastrarFilme />} />

        {/* Qualquer rota inválida → volta para entrada */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}







export default App;
