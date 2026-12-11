import { useState, useEffect } from 'react';
import { api } from './services/api';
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
import PresencasConfirmadas from './pages/PresencasConfirmadas';
import ArtistasSeguidos from './pages/ArtistasSeguidos';
import LocaisSeguidos from './pages/LocaisSeguidos';
import EditarArtista from './pages/EditarArtista';
import EditarLocal from './pages/EditarLocal';
import EditarEvento from './pages/EditarEvento';
import { obterSessao, limparSessao } from './services/auth';
//import { obterSessao, limparSessao, salvarSessao } from './services/auth';

function formatarPerfil(roles = []) {
    if (roles.includes('ROLE_ORGANIZADOR')) return 'Organizador';
    if (roles.includes('ROLE_ARTISTA')) return 'Artista';
    return 'Usuário';
}

function RotaOrganizador({ sessao, children }) {
    const ehOrganizador = Boolean(sessao?.roles?.includes('ROLE_ORGANIZADOR'));
    return ehOrganizador ? children : <Navigate to="/" replace />;
}

function App() {
    const [sessao, setSessao] = useState(() => obterSessao());
    const [nomeUsuario, setNomeUsuario] = useState('');
    // Estados da funcionalidade de tornar-se organizador
    //const [carregandoPromocao, setCarregandoPromocao] = useState(false);
    //const [mensagemPromocao, setMensagemPromocao] = useState('');

    useEffect(() => {
        const atualizarSessao = () => setSessao(obterSessao());
        window.addEventListener('auth-change', atualizarSessao);
        window.addEventListener('storage', atualizarSessao);
        return () => {
            window.removeEventListener('auth-change', atualizarSessao);
            window.removeEventListener('storage', atualizarSessao);
        };
    }, []);

    useEffect(() => {
        if (!sessao?.userId) {
            setNomeUsuario('');
            return;
        }
        api.get(`/usuarios/${sessao.userId}`)
            .then((res) => setNomeUsuario(res.data.nome))
            .catch(() => setNomeUsuario(''));
    }, [sessao?.userId]);

    const ehOrganizador = Boolean(sessao?.roles?.includes('ROLE_ORGANIZADOR'));

    /*
    * Funcionalidade: tornar usuário registrado em organizador.
    *
    * DESCOMENTAR quando o backend implementar:
    * POST /usuarios/me/organizador
    *
    * O backend deverá identificar o usuário pelo JWT e retornar
    * um novo LoginRespostaDTO com ROLE_ORGANIZADOR.
    */

    /*
    const tornarOrganizador = async () => {
        try {
            setCarregandoPromocao(true);
            setMensagemPromocao('');

            const response = await api.post('/usuarios/me/organizador');

            // Atualiza o token e as permissões da sessão.
            salvarSessao(response.data);

            setMensagemPromocao('Agora você é um organizador!');
        } catch (error) {
            const mensagem =
                error.response?.data?.message ||
                'Não foi possível realizar a operação.';

            setMensagemPromocao(mensagem);
        } finally {
            setCarregandoPromocao(false);
        }
    };
    */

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

                    {/* Links de usuário autenticado (usuário comum e organizador) */}
                    {sessao && (
                        <>
                            <Link to="/presencas-confirmadas" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>
                                Presenças Confirmadas
                            </Link>
                            <Link to="/artistas-seguidos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>
                                Artistas Seguidos
                            </Link>
                            <Link to="/locais-seguidos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>
                                Locais Seguidos
                            </Link>
                        </>
                    )}

                    {/* Só organizadores veem estes links no menu */}
                    {ehOrganizador && (
                        <>
                            <Link to="/Eventos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Eventos</Link>
                            <Link to="/artistas-locais" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Gestão</Link>
                        </>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {sessao ? (
                        <>
                            <span style={{ color: 'white', fontSize: '14px', fontWeight: 'bold' }}>
                                Olá {formatarPerfil(sessao.roles)} {nomeUsuario}
                            </span>

                            {/*!ehOrganizador && (
                                <button
                                    
                                    //DESCOMENTAR quando o backend estiver pronto:

                                    onClick={tornarOrganizador}
                                    disabled={carregandoPromocao}
                                    

                                    style={{
                                        backgroundColor: '#D9E2A3',
                                        color: '#1F3318',
                                        border: 'none',
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                    }}
                                >
                                    {/* DESCOMENTAR quando o backend estiver pronto:
                                        {carregandoPromocao ? 'Processando...' : 'Tornar-se organizador'}
                                    }

                                    {/* Temporariamente, o botão fica apenas como demonstração.}
                                    Tornar-se organizador
                                </button>
                            )*/}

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
                    <Route path="/presencas-confirmadas" element={<PresencasConfirmadas />} />
                    <Route path="/artistas-seguidos" element={<ArtistasSeguidos />} />
                    <Route path="/locais-seguidos" element={<LocaisSeguidos />} />

                    {/* Rotas só para organizador */}
                    <Route path="/Eventos" element={<RotaOrganizador sessao={sessao}><Eventos /></RotaOrganizador>} />
                    <Route path="/artistas-locais" element={<RotaOrganizador sessao={sessao}><ArtistasLocais /></RotaOrganizador>} />
                    <Route path="/cadastro-artista" element={<RotaOrganizador sessao={sessao}><NovoArtista /></RotaOrganizador>} />
                    <Route path="/cadastro-local" element={<RotaOrganizador sessao={sessao}><NovoLocal /></RotaOrganizador>} />
                    <Route path="/locais/:id/novo-evento" element={<RotaOrganizador sessao={sessao}><NovoRegistro /></RotaOrganizador>} />

                    <Route path="/login" element={<Login />} />
                    <Route path="/cadastro-usuario" element={<CadastroUsuario />} />

                    {/* Páginas de detalhe */}
                    <Route path="/eventos/:id" element={<EventoDetalhe />} />
                    <Route path="/locais/:id" element={<LocalDetalhe />} />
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