import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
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
import EditarArtista from './pages/EditarArtista';
import EditarLocal from './pages/EditarLocal';
import EditarEvento from './pages/EditarEvento';
import { obterSessao, limparSessao } from './services/auth';
 
function formatarPerfil(roles = []) {
    if (roles.includes('ROLE_ORGANIZADOR')) return 'Organizador';
    if (roles.includes('ROLE_ARTISTA')) return 'Artista';
    return 'Usuário';
}
 
// Protege uma rota: só renderiza a página se o usuário logado for organizador.
// Quem não é organizador e digita a URL na mão é mandado para o mapa.
function RotaOrganizador({ sessao, children }) {
    const ehOrganizador = Boolean(sessao?.roles?.includes('ROLE_ORGANIZADOR'));
    return ehOrganizador ? children : <Navigate to="/" replace />;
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
 
    const ehOrganizador = Boolean(sessao?.roles?.includes('ROLE_ORGANIZADOR'));
 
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
 
                    {/* Só organizadores veem estes links no menu */}
                    {ehOrganizador && (
                        <>
                            <Link to="/Eventos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Eventos</Link>
                            <Link to="/artistas-locais" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Artistas & Locais</Link>
                        </>
                    )}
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
                    {/* Rotas só para organizador: esconder o link não basta, porque dá para digitar a URL */}
                    <Route path="/Eventos" element={<RotaOrganizador sessao={sessao}><Eventos /></RotaOrganizador>} />
                    <Route path="/artistas-locais" element={<RotaOrganizador sessao={sessao}><ArtistasLocais /></RotaOrganizador>} />
                    {/* Cadastros: sem link no menu, abertos pelos botões da página Artistas & Locais */}
                    <Route path="/cadastro-artista" element={<RotaOrganizador sessao={sessao}><NovoArtista /></RotaOrganizador>} />
                    <Route path="/cadastro-local" element={<RotaOrganizador sessao={sessao}><NovoLocal /></RotaOrganizador>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/cadastro-usuario" element={<CadastroUsuario />} />
 
                    {/* Páginas de detalhe (o :id vem da URL e é lido com useParams) */}
                    <Route path="/eventos/:id" element={<EventoDetalhe />} />
                    <Route path="/locais/:id" element={<LocalDetalhe />} />
                    {/* Novo evento: aberto a partir da página do local (só organizador) */}
                    <Route path="/locais/:id/novo-evento" element={<NovoRegistro />} />
                    <Route path="/artistas/:id" element={<ArtistaDetalhe />} />
 
                    {/* Edição: só organizador */}
                    <Route path="/eventos/:id/editar" element={<RotaOrganizador sessao={sessao}><EditarEvento /></RotaOrganizador>} />
                    <Route path="/locais/:id/editar" element={<RotaOrganizador sessao={sessao}><EditarLocal /></RotaOrganizador>} />
                    <Route path="/artistas/:id/editar" element={<RotaOrganizador sessao={sessao}><EditarArtista /></RotaOrganizador>} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}
 
export default App;
 
