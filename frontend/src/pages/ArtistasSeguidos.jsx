import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

function ArtistasSeguidos() {
    const [sessao, setSessao] = useState(() => obterSessao());
    const [artistas, setArtistas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const navigate = useNavigate();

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
            setArtistas([]);
            setCarregando(false);
            return;
        }

        setCarregando(true);
        api.get(`/usuarios/${sessao.userId}/artistas`)
            .then((res) => setArtistas(res.data))
            .catch((err) => console.error('Erro ao carregar artistas seguidos:', err))
            .finally(() => setCarregando(false));
    }, [sessao?.userId]);

    const deixarDeSeguir = async (artistaId) => {
        try {
            await api.delete(`/usuarios/${sessao.userId}/artistas/${artistaId}`);
            setArtistas((prev) => prev.filter((a) => a.usuario_id !== artistaId));
        } catch (err) {
            if (err.response?.status === 401) {
                alert('A sua sessão expirou. Inicie sessão novamente.');
                navigate('/login');
                return;
            }
            console.error('Erro ao deixar de seguir artista:', err);
            alert('Não foi possível deixar de seguir o artista.');
        }
    };

    if (!sessao) {
        return (
            <div style={{ maxWidth: '700px', margin: '0 auto', backgroundColor: 'white', padding: '24px', borderRadius: '12px' }}>
                <h2 style={{ marginTop: 0, color: '#1F3318' }}>Artistas Seguidos</h2>
                <p>Faça login para visualizar os artistas que você segue.</p>
                <Link
                    to="/login"
                    style={{ display: 'inline-block', backgroundColor: '#8F9C3B', color: 'white', padding: '10px 16px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}
                >
                    Entrar
                </Link>
            </div>
        );
    }

    if (carregando) {
        return <p>A carregar artistas seguidos...</p>;
    }

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <h2 style={{ color: '#1F3318', marginTop: 0 }}>Artistas Seguidos</h2>

            {artistas.length === 0 ? (
                <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
                    <p style={{ marginTop: 0, color: '#555' }}>Você ainda não segue nenhum artista.</p>
                    <Link to="/" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>
                        Descobrir artistas nos eventos do Mapa Cultural →
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {artistas.map((artista) => {
                        const nomeCompleto = [artista.nome, artista.sobrenome].filter(Boolean).join(' ');
                        return (
                            <div
                                key={artista.usuario_id}
                                style={{
                                    backgroundColor: 'white',
                                    padding: '18px',
                                    borderRadius: '10px',
                                    borderLeft: '6px solid #8F9C3B',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '14px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <div>
                                    <Link
                                        to={`/artistas/${artista.usuario_id}`}
                                        style={{ color: '#1F3318', fontWeight: 'bold', fontSize: '18px', textDecoration: 'none' }}
                                    >
                                        {nomeCompleto}
                                    </Link>
                                    {artista.tipo_arte && (
                                        <div style={{ marginTop: '6px' }}>
                                            <span
                                                style={{
                                                    backgroundColor: '#f6f4ea',
                                                    color: '#1F3318',
                                                    padding: '3px 10px',
                                                    borderRadius: '12px',
                                                    fontSize: '13px',
                                                    fontWeight: 'bold',
                                                }}
                                            >
                                                {artista.tipo_arte}
                                                {artista.sub_genero && ` • ${artista.sub_genero}`}
                                            </span>
                                        </div>
                                    )}
                                    {artista.descricao && (
                                        <p style={{ margin: '8px 0 0 0', color: '#555', fontSize: '14px' }}>{artista.descricao}</p>
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <Link
                                        to={`/artistas/${artista.usuario_id}`}
                                        style={{
                                            backgroundColor: '#8F9C3B',
                                            color: 'white',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            textDecoration: 'none',
                                            fontWeight: 'bold',
                                            fontSize: '14px',
                                        }}
                                    >
                                        Ver perfil
                                    </Link>
                                    <button
                                        onClick={() => deixarDeSeguir(artista.usuario_id)}
                                        style={{
                                            backgroundColor: '#6c757d',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '14px',
                                        }}
                                    >
                                        Deixar de seguir
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default ArtistasSeguidos;