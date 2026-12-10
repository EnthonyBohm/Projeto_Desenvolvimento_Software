import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

// Página de detalhe de um artista: /artistas/:id   (o id é o usuario_id do artista)
// Endpoints usados:
//   GET    /artistas/{id}                       -> ArtistaDTO { usuario_id, email, nome, sobrenome, tipo_arte, sub_genero, descricao }
//   GET    /eventos  +  GET /eventos/{id}/artistas  -> para descobrir em quais eventos o artista participa (ver nota abaixo)
//   GET    /usuarios/{userId}/artistas          -> artistas que o usuário segue
//   POST   /usuarios/{userId}/artistas/{id}     -> seguir artista        (precisa de login)
//   DELETE /usuarios/{userId}/artistas/{id}     -> deixar de seguir      (precisa de login)
//
// NOTA: o back-end ainda não tem GET /artistas/{id}/eventos. Por isso esta página
// busca todos os eventos e pergunta a cada um quais artistas participam.
// Funciona bem com poucos eventos; se o back ganhar esse endpoint, troque a
// função carregarEventosDoArtista por um único api.get(`/artistas/${id}/eventos`).

function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}

async function carregarEventosDoArtista(artistaId) {
    const { data: eventos } = await api.get('/eventos');

    const resultados = await Promise.all(
        eventos.map((evento) =>
            api.get(`/eventos/${evento.id}/artistas`)
                .then((res) => (res.data.some((a) => String(a.usuario_id) === String(artistaId)) ? evento : null))
                .catch(() => null)
        )
    );

    return resultados.filter(Boolean);
}

function ArtistaDetalhe() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [artista, setArtista] = useState(null);
    const [eventos, setEventos] = useState([]);
    const [seguindo, setSeguindo] = useState(false);
    const [sessao, setSessao] = useState(() => obterSessao());
    const [carregando, setCarregando] = useState(true);
    const [naoEncontrado, setNaoEncontrado] = useState(false);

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
        setCarregando(true);
        setNaoEncontrado(false);

        api.get(`/artistas/${id}`)
            .then((res) => setArtista(res.data))
            .catch((err) => {
                if (err.response?.status === 404) setNaoEncontrado(true);
                console.error('Erro ao carregar artista:', err);
            })
            .finally(() => setCarregando(false));

        carregarEventosDoArtista(id)
            .then(setEventos)
            .catch((err) => console.error('Erro ao carregar eventos do artista:', err));
    }, [id]);

    // Verifica se o usuário logado já segue este artista
    useEffect(() => {
        if (!sessao?.userId) {
            setSeguindo(false);
            return;
        }

        api.get(`/usuarios/${sessao.userId}/artistas`)
            .then((res) => setSeguindo(res.data.some((a) => String(a.usuario_id) === String(id))))
            .catch((err) => console.error('Erro ao verificar artistas seguidos:', err));
    }, [sessao?.userId, id]);

    const alternarSeguir = async () => {
        if (!sessao?.userId) {
            alert('Precisa iniciar sessão para seguir um artista.');
            navigate('/login');
            return;
        }

        try {
            if (seguindo) {
                await api.delete(`/usuarios/${sessao.userId}/artistas/${id}`);
                setSeguindo(false);
            } else {
                await api.post(`/usuarios/${sessao.userId}/artistas/${id}`);
                setSeguindo(true);
            }
        } catch (error) {
            const status = error.response?.status;
            console.error('Erro ao seguir artista:', error.response || error);

            if (status === 409) {
                setSeguindo(true); // já seguia
                return;
            }
            if (status === 401) {
                alert('A sua sessão expirou. Inicie sessão novamente.');
                navigate('/login');
                return;
            }
            alert(error.response?.data?.erro || 'Não foi possível atualizar.');
        }
    };

    if (carregando) {
        return <p>A carregar artista...</p>;
    }

    if (naoEncontrado || !artista) {
        return (
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
                <h2 style={{ marginTop: 0 }}>Artista não encontrado</h2>
                <Link to="/artistas-locais" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Artistas & Locais</Link>
            </div>
        );
    }

    const eventosOrdenados = [...eventos].sort((a, b) =>
        String(a.data_evento).localeCompare(String(b.data_evento))
    );

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Link to="/artistas-locais" style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para Artistas & Locais</Link>

            {/* Dados do artista */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px', flexWrap: 'wrap' }}>
                    <div>
                        <h2 style={{ margin: '0 0 6px 0', color: '#1F3318' }}>
                            {[artista.nome, artista.sobrenome].filter(Boolean).join(' ')}
                        </h2>
                        {artista.tipo_arte && (
                            <span
                                style={{
                                    backgroundColor: '#8F9C3B',
                                    color: 'white',
                                    padding: '3px 10px',
                                    borderRadius: '12px',
                                    fontSize: '13px',
                                    fontWeight: 'bold',
                                }}
                            >
                                {artista.tipo_arte}
                                {artista.sub_genero && ` • ${artista.sub_genero}`}
                            </span>
                        )}
                    </div>

                    <button
                        onClick={alternarSeguir}
                        style={{
                            backgroundColor: seguindo ? '#6c757d' : '#8F9C3B',
                            color: 'white',
                            border: 'none',
                            padding: '10px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                        }}
                    >
                        {seguindo ? 'Seguindo ✓' : 'Seguir Artista'}
                    </button>
                </div>

                {artista.descricao && <p style={{ marginTop: '16px' }}>{artista.descricao}</p>}
                {artista.email && (
                    <p style={{ margin: '6px 0' }}><strong>Contato:</strong> {artista.email}</p>
                )}
            </div>

            {/* Eventos em que o artista participa */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <h3 style={{ marginTop: 0, color: '#1F3318' }}>Eventos com este artista</h3>

                {eventosOrdenados.length === 0 && <p style={{ color: '#555' }}>Este artista ainda não está em nenhum evento.</p>}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {eventosOrdenados.map((evento) => (
                        <Link
                            key={evento.id}
                            to={`/eventos/${evento.id}`}
                            style={{
                                display: 'block',
                                padding: '12px',
                                borderRadius: '8px',
                                backgroundColor: '#f6f4ea',
                                color: '#1F3318',
                                textDecoration: 'none',
                            }}
                        >
                            <strong>{evento.nome}</strong>
                            <br />
                            <small style={{ color: '#555' }}>
                                Data: {formatarData(evento.data_evento)} • Local: {evento.local_nome || 'Não informado'}
                            </small>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default ArtistaDetalhe;
