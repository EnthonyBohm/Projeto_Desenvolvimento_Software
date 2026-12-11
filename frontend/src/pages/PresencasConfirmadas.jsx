import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}

function PresencasConfirmadas() {
    const [sessao, setSessao] = useState(() => obterSessao());
    const [eventos, setEventos] = useState([]);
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
            setEventos([]);
            setCarregando(false);
            return;
        }

        setCarregando(true);
        api.get(`/usuarios/${sessao.userId}/eventos`)
            .then((res) => setEventos(res.data))
            .catch((err) => console.error('Erro ao carregar presenças confirmadas:', err))
            .finally(() => setCarregando(false));
    }, [sessao?.userId]);

    const cancelarPresenca = async (eventoId) => {
        try {
            await api.delete(`/usuarios/${sessao.userId}/eventos/${eventoId}`);
            setEventos((prev) => prev.filter((e) => e.id !== eventoId));
        } catch (err) {
            if (err.response?.status === 401) {
                alert('A sua sessão expirou. Inicie sessão novamente.');
                navigate('/login');
                return;
            }
            console.error('Erro ao cancelar presença:', err);
            alert('Não foi possível cancelar a presença.');
        }
    };

    if (!sessao) {
        return (
            <div style={{ maxWidth: '700px', margin: '0 auto', backgroundColor: 'white', padding: '24px', borderRadius: '12px' }}>
                <h2 style={{ marginTop: 0, color: '#1F3318' }}>Presenças Confirmadas</h2>
                <p>Faça login para visualizar os eventos em que você confirmou presença.</p>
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
        return <p>A carregar presenças confirmadas...</p>;
    }

    const eventosOrdenados = [...eventos].sort((a, b) =>
        String(a.data_evento).localeCompare(String(b.data_evento))
    );

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <h2 style={{ color: '#1F3318', marginTop: 0 }}>Minhas Presenças Confirmadas</h2>

            {eventosOrdenados.length === 0 ? (
                <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
                    <p style={{ marginTop: 0, color: '#555' }}>Você ainda não confirmou presença em nenhum evento.</p>
                    <Link to="/" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>
                        Explorar eventos no Mapa Cultural →
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {eventosOrdenados.map((evento) => (
                        <div
                            key={evento.id}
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
                                    to={`/eventos/${evento.id}`}
                                    style={{ color: '#1F3318', fontWeight: 'bold', fontSize: '18px', textDecoration: 'none' }}
                                >
                                    {evento.nome}
                                </Link>
                                {evento.descricao && (
                                    <p style={{ margin: '6px 0', color: '#444' }}>{evento.descricao}</p>
                                )}
                                <small style={{ color: '#555' }}>
                                    Data: {formatarData(evento.data_evento)} • Local: {evento.local_nome || 'Não informado'} • Estado:{' '}
                                    <strong>{evento.status_evento || 'ativo'}</strong>
                                </small>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <Link
                                    to={`/eventos/${evento.id}`}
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
                                    Ver evento
                                </Link>
                                <button
                                    onClick={() => cancelarPresenca(evento.id)}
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
                                    Cancelar presença
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default PresencasConfirmadas;