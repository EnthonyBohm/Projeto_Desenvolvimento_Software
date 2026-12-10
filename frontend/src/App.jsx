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
import EventoDetalhe from './pages/EventoDetalhe';
import LocalDetalhe from './pages/LocalDetalhe';
import ArtistaDetalhe from './pages/ArtistaDetalhe';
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
            <nav
                style={{
                    padding: '20px',
                    backgroundColor: '#8F9C3B',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                }}
            >
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Mapa Cultural</Link>
                    <Link to="/Eventos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Eventos</Link>
                    <Link to="/artistas-locais" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Artistas & Locais</Link>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {sessao ? (
                        <>
                            <span style={{ color: 'white', fontSize: '14px', fontWeight: 'bold' }}>
                                {formatarPerfil(sessao.roles)} #{sessao.userId}
                            </span>
                            <button
                                onClick={limparSessao}
                                style={{
                                    backgroundColor: '#1F3318',
                                    color: 'white',
                                    border: 'none',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                }}
                            >
                                Sair
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Entrar</Link>
                            <Link
                                to="/cadastro-usuario"
                                style={{
                                    backgroundColor: '#1F3318',
                                    color: 'white',
                                    textDecoration: 'none',
                                    fontWeight: 'bold',
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                }}
                            >
                                Cadastrar
                            </Link>
                        </>
                    )}
                </div>
            </nav>

            {/* Gestor de Páginas */}
            <div style={{ padding: '20px' }}>
                <Routes>
                    <Route path="/" element={<MapaCultural />} />
                    <Route path="/Eventos" element={<Eventos />} />
                    <Route path="/artistas-locais" element={<ArtistasLocais />} />
                    <Route path="/cadastro-artista" element={<NovoArtista />} />
                    <Route path="/cadastro-local" element={<NovoLocal />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/cadastro-usuario" element={<CadastroUsuario />} />

                    {/* Páginas de detalhe (o :id vem da URL e é lido com useParams) */}
                    <Route path="/eventos/:id" element={<EventoDetalhe />} />
                    <Route path="/locais/:id" element={<LocalDetalhe />} />
                    {/* Novo evento: aberto a partir da página do local (só organizador) */}
                    <Route path="/locais/:id/novo-evento" element={<NovoRegistro />} />
                    <Route path="/artistas/:id" element={<ArtistaDetalhe />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;
