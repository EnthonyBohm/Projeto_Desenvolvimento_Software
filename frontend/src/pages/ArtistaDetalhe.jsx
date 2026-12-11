import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

const URL_API = 'http://localhost:8080';
 
// Página de detalhe de um artista: /artistas/:id   (o id é o usuario_id do artista)
// Endpoints usados:
//   GET    /artistas/{id}                       -> ArtistaDTO { usuario_id, email, nome, sobrenome, tipo_arte, sub_genero, descricao }
//   GET    /artistas/{id}/eventos               -> eventos em que o artista se apresenta (tabela participa_evento)  [endpoint NOVO no back]
//   GET    /usuarios/{userId}/artistas          -> artistas que o usuário logado segue
//   POST   /usuarios/{userId}/artistas/{id}     -> seguir artista        (precisa de login)
//   DELETE /usuarios/{userId}/artistas/{id}     -> deixar de seguir      (precisa de login)
//
// Se a lista de eventos falhar (ex.: 404 porque o back ainda não tem o endpoint novo),
// a página mostra o erro em vez de "nenhum evento", para não esconder o problema.
 
function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}
 
function ListaEventos({ eventos, vazio }) {
    const ordenados = [...eventos].sort((a, b) =>
        String(a.data_evento).localeCompare(String(b.data_evento))
    );
 
    if (ordenados.length === 0) {
        return <p style={{ color: '#555' }}>{vazio}</p>;
    }
 
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {ordenados.map((evento) => (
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
                        Data: {formatarData(evento.data_evento)} • Local: {evento.local_nome || 'Não informado'} • Estado: <strong>{evento.status_evento || 'ativo'}</strong>
                    </small>
                </Link>
            ))}
        </div>
    );
}
 
function ArtistaDetalhe() {
    const { id } = useParams();
    const navigate = useNavigate();
 
    const [artista, setArtista] = useState(null);
    const [eventos, setEventos] = useState([]);            // tabela participa_evento
    const [erroEventos, setErroEventos] = useState('');
    const [seguindo, setSeguindo] = useState(false);
    const [sessao, setSessao] = useState(() => obterSessao());
    const [carregando, setCarregando] = useState(true);
    const [naoEncontrado, setNaoEncontrado] = useState(false);
 
    const ehOrganizador = Boolean(sessao?.roles?.includes('ROLE_ORGANIZADOR'));
 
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
 
        setErroEventos('');
        api.get(`/artistas/${id}/eventos`)
            .then((res) => setEventos(res.data))
            .catch((err) => {
                console.error('Erro ao carregar eventos do artista:', err.response || err);
                const status = err.response?.status;
                setErroEventos(
                    status === 404
                        ? 'Não foi possível carregar os eventos (404). Confira se o back foi recompilado com o endpoint GET /artistas/{id}/eventos.'
                        : `Não foi possível carregar os eventos (${status || 'sem resposta do servidor'}).`
                );
            });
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
 
    const remover = async () => {
        if (!window.confirm('Remover este artista? A conta de usuário dele também será apagada, junto com todas as suas ligações.')) return;
 
        try {
            await api.delete(`/artistas/${id}`);
            navigate('/artistas-locais');
        } catch (error) {
            console.error('Erro ao remover:', error.response || error);
            const status = error.response?.status;
            if (status === 403) alert('Apenas organizadores podem remover artistas.');
            else if (status === 401) { alert('A sua sessão expirou. Inicie sessão novamente.'); navigate('/login'); }
            else alert(error.response?.data?.erro || 'Não foi possível remover.');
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
 
    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Link to="/artistas-locais" style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para Artistas & Locais</Link>
 
            {/* Ações do organizador */}
            {ehOrganizador && (
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <Link
                        to={`/artistas/${id}/editar`}
                        style={{ backgroundColor: '#1F3318', color: 'white', textDecoration: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold' }}
                    >
                        Editar Artista
                    </Link>
                    <button
                        onClick={remover}
                        style={{ backgroundColor: '#d9534f', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Remover Artista
                    </button>
                </div>
            )}
 
            {/* Dados do artista */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '22px', flexWrap: 'wrap' }}>
                    {artista.imagem_url ? (
                        <img
                            src={`${URL_API}${artista.imagem_url}`}
                            alt={`Foto de perfil de ${artista.nome}`}
                            style={{ width: 150, height: 150, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                        />
                    ) : (
                        <div
                            aria-label="Artista sem foto"
                            style={{ width: 150, height: 150, borderRadius: '50%', backgroundColor: '#e8eadb', color: '#1F3318', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 'bold', flexShrink: 0 }}
                        >
                            {[artista.nome, artista.sobrenome].filter(Boolean).map((parte) => parte[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                    )}
                    <div style={{ flex: 1, minWidth: 220 }}>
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
                    </div>
                </div>
 
                {artista.descricao && <p style={{ marginTop: '16px' }}>{artista.descricao}</p>}
                {artista.email && (
                    <p style={{ margin: '6px 0' }}><strong>Contato:</strong> {artista.email}</p>
                )}
            </div>
 
            {/* Eventos em que o artista participa (participa_evento) */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <h3 style={{ marginTop: 0, color: '#1F3318' }}>Eventos com este artista</h3>
                {erroEventos ? (
                    <div style={{ padding: '10px', borderRadius: '6px', backgroundColor: '#f8d7da', color: '#721c24' }}>
                        {erroEventos}
                    </div>
                ) : (
                    <ListaEventos eventos={eventos} vazio="Este artista ainda não está escalado em nenhum evento." />
                )}
            </div>
        </div>
    );
}
 
export default ArtistaDetalhe;
 
