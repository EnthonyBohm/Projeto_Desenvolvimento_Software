import { useState, useEffect } from 'react';

import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

function Eventos() {
    const [eventos, setEventos] = useState([]);
    const [sessao, setSessao] = useState(() => obterSessao());
    const [meusEventosNomes, setMeusEventosNomes] = useState([]);
    const [filtroStatus, setFiltroStatus] = useState('todos');
    const [carregando, setCarregando] = useState(true);

    const navigate = useNavigate();

    const obterId = (obj, indexFallback = 0) =>
        obj?.id ?? obj?.eventoId ?? obj?.idEvento ?? (indexFallback + 1);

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
        api.get('/eventos')
            .then((res) => setEventos(res.data))
            .catch((error) => console.error('Erro ao carregar eventos:', error))
            .finally(() => setCarregando(false));
    }, []);

    useEffect(() => {
        if (!sessao?.userId) {
            setMeusEventosNomes([]);
            return;
        }

        api.get(`/usuarios/${sessao.userId}/eventos`)
            .then((res) => {
                setMeusEventosNomes(res.data.map((ev) => ev.nome));
            })
            .catch((err) => {
                console.error('Erro ao procurar presenças do utilizador:', err);
                setMeusEventosNomes([]);
            });
    }, [sessao?.userId]);

    const alternarPresenca = async (evento, evId) => {
        if (!sessao?.userId) {
            alert('Precisa de iniciar sessão para confirmar presença num evento.');
            navigate('/login');
            return;
        }

        const jaConfirmado = meusEventosNomes.includes(evento.nome);
        try {
            if (jaConfirmado) {
                await api.delete(`/usuarios/${sessao.userId}/eventos/${evId}`);
                setMeusEventosNomes(meusEventosNomes.filter((nome) => nome !== evento.nome));
            } else {
                await api.post(`/usuarios/${sessao.userId}/eventos/${evId}`);
                setMeusEventosNomes([...meusEventosNomes, evento.nome]);
            }
        } catch (error) {
            const status = error.response?.status;

            if (status === 409) {
                if (!meusEventosNomes.includes(evento.nome)) {
                    setMeusEventosNomes([...meusEventosNomes, evento.nome]);
                }
                return;
            }

            if (status === 401) {
                alert('A sua sessão expirou. Inicie sessão novamente.');
                navigate('/login');
                return;
            }

            console.error('Erro detalhado ao atualizar presença:', error.response || error);
            alert(`Não foi possível atualizar a presença (Status: ${status || 'Erro'}).`);
        }
    };

    const excluirEvento = async (id, nomeEvento) => {
        if (!sessao?.userId) {
            alert('Precisa de iniciar sessão para excluir um evento.');
            navigate('/login');
            return;
        }

        if (!window.confirm('Tem a certeza de que deseja excluir este evento?')) return;

        try {
            await api.delete(`/eventos/${id}`);
            setEventos(eventos.filter((evento) => evento.nome !== nomeEvento));
        } catch (error) {
            const status = error.response?.status;
            console.error('Erro ao excluir evento:', error.response || error);

            if (status === 403) {
                alert('Apenas organizadores têm permissão para excluir eventos.');
            } else if (status === 401) {
                alert('A sua sessão expirou. Inicie sessão novamente.');
                navigate('/login');
            } else {
                alert('Não foi possível excluir o evento.');
            }
        }
    };

    const ehOrganizador = Boolean(sessao?.roles?.includes('ROLE_ORGANIZADOR'));

    const eventosComId = eventos.map((evento, idx) => ({
        ...evento,
        _evId: obterId(evento, idx),
    }));

    const eventosFiltrados = filtroStatus === 'todos'

        ? eventosComId
        : eventosComId.filter((e) => (e.status_evento || 'ativo') === filtroStatus);

    if (carregando) {
        return <p>A carregar eventos...</p>;
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                <h2>Eventos Culturais</h2>

                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <div>
                        <label style={{ marginRight: '8px', fontWeight: 'bold' }}>Filtrar por estado:</label>
                        <select
                            value={filtroStatus}
                            onChange={(e) => setFiltroStatus(e.target.value)}
                            style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc' }}
                        >
                            <option value="todos">Todos</option>
                            <option value="ativo">Ativo</option>
                            <option value="cancelado">Cancelado</option>
                            <option value="encerrado">Encerrado</option>
                        </select>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {eventosFiltrados.map((evento) => {
                    const confirmado = meusEventosNomes.includes(evento.nome);
                    return (
                        <div
                            key={evento.nome || evento._evId}
                            style={{
                                backgroundColor: 'white',
                                padding: '18px',
                                borderRadius: '8px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                borderLeft: confirmado ? '6px solid #8F9C3B' : '6px solid transparent',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
                            }}
                        >
                            <div>
                                <h3 style={{ margin: '0 0 6px 0' }}>
                                    <Link to={`/eventos/${evento._evId}`} style={{ color: '#1F3318' }}>{evento.nome}</Link>
                                </h3>
                                <p style={{ margin: '0 0 6px 0' }}>{evento.descricao}</p>
                                <small style={{ color: '#555' }}>
                                    Data: {evento.data_evento || 'Não informada'} • Estado: <strong>{evento.status_evento || 'ativo'}</strong>
                                </small>
                            </div>

                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    onClick={() => alternarPresenca(evento, evento._evId)}
                                    style={{
                                        backgroundColor: confirmado ? '#6c757d' : '#8F9C3B',
                                        color: 'white',
                                        border: 'none',
                                        padding: '8px 12px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    {confirmado ? 'Presença Confirmada ✓' : 'Eu Vou'}
                                </button>

                                {ehOrganizador && (
                                    <button
                                        onClick={() => excluirEvento(evento._evId, evento.nome)}
                                        style={{
                                            backgroundColor: '#d9534f',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        Excluir
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default Eventos;