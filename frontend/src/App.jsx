import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Eventos from './pages/Eventos';
import './App.css';
import MapaCultural from './pages/MapaCultural';
import NovoRegistro from './pages/NovoRegistro';
import ArtistasLocais from './pages/ArtistasLocais';
import NovoArtista from './pages/NovoArtista';
import NovoLocal from './pages/NovoLocal';
import Login from './pages/Login';
import CadastroUsuario from './pages/CadastroUsuario';
import { obterSessao, limparSessao } from './services/auth';

function formatarPerfil(roles = []) {
    if (roles.includes('ROLE_ORGANIZADOR')) return 'Organizador';
    if (roles.includes('ROLE_ARTISTA')) return 'Artista';
    return 'Usuário';
}

function App() {
    const [sessao, setSessao] = useState(() => obterSessao());

    useEffect(() => {
        const atualizarSessao = () => setSessao(obterSessao());
        window.addEventListener('auth-change', atualizarSessao);
        window.addEventListener('storage', atualizarSessao);

        return () => {
            window.removeEventListener('auth-change', atualizarSessao);
            window.removeEventListener('storage', atualizarSessao);
        };
    }, []);

    return (
        <BrowserRouter>
            {/* Barra de Navegação */}


            <nav style={{ padding: '20px', backgroundColor: '#8F9C3B', display: 'flex', gap: '20px' }}>
                <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Mapa Cultural</Link>
                <Link to="/Eventos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Eventos</Link>
                <Link to="/artistas-locais" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Artistas & Locais</Link>
                <Link to="/cadastro" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Novo Registro</Link>
            </nav>

            {/* Gestor de Páginas */}
            <div style={{ padding: '20px' }}>
                <Routes>
                    <Route path="/" element={<MapaCultural />} />
                    <Route path="/Eventos" element={<Eventos />} />
                    <Route path="/artistas-locais" element={<ArtistasLocais />} />
                    <Route path="/cadastro" element={<NovoRegistro />} />
                    <Route path="/cadastro-artista" element={<NovoArtista />} />
                    <Route path="/cadastro-local" element={<NovoLocal />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/cadastro-usuario" element={<CadastroUsuario />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;