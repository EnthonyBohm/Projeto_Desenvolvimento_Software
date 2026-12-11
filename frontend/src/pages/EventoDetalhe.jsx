import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

const URL_API = 'http://localhost:8080';
 
// Página de detalhe de um evento: /eventos/:id
// Endpoints usados (todos os GET são públicos no Spring):
//   GET    /eventos/{id}                         -> EventoDTO
//   GET    /eventos/{id}/artistas                -> lista de ArtistaDTO
//   GET    /eventos/{id}/usuarios                -> lista de inscritos (só usamos a contagem)
//   GET    /usuarios/{userId}/eventos            -> eventos com presença confirmada
//   POST   /usuarios/{userId}/eventos/{id}       -> confirmar presença   (precisa de login)
//   DELETE /usuarios/{userId}/eventos/{id}       -> cancelar presença    (precisa de login)
//   POST   /eventos/{id}/artistas/{artistaId}    -> vincular artista     (precisa de login)
//   DELETE /eventos/{id}/artistas/{artistaId}    -> desvincular artista  (precisa de login)
 
function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}
 
function mensagemDeErro(error, padrao) {
    // O GlobalExceptionHandler do Spring devolve { "erro": "mensagem" }
    return error.response?.data?.erro || padrao;
}
 
function EventoDetalhe() {
    const { id } = useParams();
    const navigate = useNavigate();
 
    const [evento, setEvento] = useState(null);
    const [artistas, setArtistas] = useState([]);
    const [totalInscritos, setTotalInscritos] = useState(0);
    const [confirmado, setConfirmado] = useState(false);
    const [sessao, setSessao] = useState(() => obterSessao());
    const [carregando, setCarregando] = useState(true);
    const [naoEncontrado, setNaoEncontrado] = useState(false);
 
    // Para o organizador vincular artistas ao evento
    const [todosArtistas, setTodosArtistas] = useState([]);
    const [artistaSelecionado, setArtistaSelecionado] = useState('');
 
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
 
    // Dados do evento, artistas e inscritos
    useEffect(() => {
        setCarregando(true);
        setNaoEncontrado(false);
 
        api.get(`/eventos/${id}`)
            .then((res) => setEvento(res.data))
            .catch((err) => {
                if (err.response?.status === 404) setNaoEncontrado(true);
                console.error('Erro ao carregar evento:', err);
            })
            .finally(() => setCarregando(false));
 
        api.get(`/eventos/${id}/artistas`)
            .then((res) => setArtistas(res.data))
            .catch((err) => console.error('Erro ao carregar artistas do evento:', err));
 
        api.get(`/eventos/${id}/usuarios`)
            .then((res) => setTotalInscritos(res.data.length))
            .catch((err) => console.error('Erro ao carregar inscritos:', err));
    }, [id]);
 
    // Verifica se o usuário logado já confirmou presença
    useEffect(() => {
        if (!sessao?.userId) {
            setConfirmado(false);
            return;
        }
 
        api.get(`/usuarios/${sessao.userId}/eventos`)
            .then((res) => setConfirmado(res.data.some((ev) => String(ev.id) === String(id))))
            .catch((err) => console.error('Erro ao verificar presença:', err));
    }, [sessao?.userId, id]);
 
    // Lista de todos os artistas, só para o organizador
    useEffect(() => {
        if (!ehOrganizador) return;
 
        api.get('/artistas')
            .then((res) => setTodosArtistas(res.data))
            .catch((err) => console.error('Erro ao carregar artistas:', err));
    }, [ehOrganizador]);
 
    const alternarPresenca = async () => {
        if (!sessao?.userId) {
            alert('Precisa iniciar sessão para confirmar presença num evento.');
            navigate('/login');
            return;
        }
 
        try {
            if (confirmado) {
                await api.delete(`/usuarios/${sessao.userId}/eventos/${id}`);
                setConfirmado(false);
                setTotalInscritos((n) => Math.max(0, n - 1));
            } else {
                await api.post(`/usuarios/${sessao.userId}/eventos/${id}`);
                setConfirmado(true);
                setTotalInscritos((n) => n + 1);
            }
        } catch (error) {
            const status = error.response?.status;
            console.error('Erro ao atualizar presença:', error.response || error);
 
            if (status === 401) {
                alert('A sua sessão expirou. Inicie sessão novamente.');
                navigate('/login');
                return;
            }
 
            // 409 pode ser "já confirmada" ou "evento não aceita confirmação" (cancelado/encerrado/passado)
            alert(mensagemDeErro(error, 'Não foi possível atualizar a presença.'));
        }
    };
 
    const remover = async () => {
        if (!window.confirm('Remover este evento? As presenças confirmadas e os artistas vinculados a ele também serão apagados.')) return;
 
        try {
            await api.delete(`/eventos/${id}`);
            navigate('/Eventos');
        } catch (error) {
            console.error('Erro ao remover:', error.response || error);
            const status = error.response?.status;
            if (status === 403) alert('Apenas organizadores podem remover eventos.');
            else if (status === 401) { alert('A sua sessão expirou. Inicie sessão novamente.'); navigate('/login'); }
            else alert(error.response?.data?.erro || 'Não foi possível remover.');
        }
    };
 
    const vincularArtista = async () => {
        if (!artistaSelecionado) return;
 
        try {
            await api.post(`/eventos/${id}/artistas/${artistaSelecionado}`);
            const artista = todosArtistas.find((a) => String(a.usuario_id) === String(artistaSelecionado));
            if (artista) setArtistas([...artistas, artista]);
            setArtistaSelecionado('');
        } catch (error) {
            console.error('Erro ao vincular artista:', error.response || error);
            alert(mensagemDeErro(error, 'Não foi possível vincular o artista.'));
        }
    };
 
    const desvincularArtista = async (artistaId) => {
        if (!window.confirm('Remover este artista do evento?')) return;
 
        try {
            await api.delete(`/eventos/${id}/artistas/${artistaId}`);
            setArtistas(artistas.filter((a) => a.usuario_id !== artistaId));
        } catch (error) {
            console.error('Erro ao desvincular artista:', error.response || error);
            alert(mensagemDeErro(error, 'Não foi possível remover o artista.'));
        }
    };
 
    if (carregando) {
        return <p>A carregar evento...</p>;
    }
 
    if (naoEncontrado || !evento) {
        return (
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
                <h2 style={{ marginTop: 0 }}>Evento não encontrado</h2>
                <Link to="/Eventos" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Eventos</Link>
            </div>
        );
    }
 
    const temCoordenadas =
        evento.local_latitude != null &&
        evento.local_longitude != null &&
        Number.isFinite(Number(evento.local_latitude)) &&
        Number.isFinite(Number(evento.local_longitude));
 
    const status = evento.status_evento || 'ativo';
    const corStatus = status === 'ativo' ? '#8F9C3B' : status === 'cancelado' ? '#d9534f' : '#6c757d';
 
    // Artistas que ainda não estão no evento (para o select do organizador)
    const artistasDisponiveis = todosArtistas.filter(
        (a) => !artistas.some((v) => v.usuario_id === a.usuario_id)
    );
 
    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Link to="/Eventos" style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para Eventos</Link>
 
            {/* Ações do organizador */}
            {ehOrganizador && (
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <Link
                        to={`/eventos/${id}/editar`}
                        style={{ backgroundColor: '#1F3318', color: 'white', textDecoration: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold' }}
                    >
                        Editar Evento
                    </Link>
                    <button
                        onClick={remover}
                        style={{ backgroundColor: '#d9534f', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Remover Evento
                    </button>
                </div>
            )}
 
            {/* Cabeçalho do evento */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                {evento.imagem_url && <img src={`${URL_API}${evento.imagem_url}`} alt={`Imagem de ${evento.nome}`} style={{ display: 'block', width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 10, marginBottom: 20 }} />}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px', flexWrap: 'wrap' }}>
                    <div>
                        <h2 style={{ margin: '0 0 8px 0', color: '#1F3318' }}>{evento.nome}</h2>
                        <span
                            style={{
                                backgroundColor: corStatus,
                                color: 'white',
                                padding: '3px 10px',
                                borderRadius: '12px',
                                fontSize: '13px',
                                fontWeight: 'bold',
                            }}
                        >
                            {status}
                        </span>
                    </div>
 
                    <button
                        onClick={alternarPresenca}
                        style={{
                            backgroundColor: confirmado ? '#6c757d' : '#8F9C3B',
                            color: 'white',
                            border: 'none',
                            padding: '10px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                        }}
                    >
                        {confirmado ? 'Presença Confirmada ✓' : 'Eu Vou'}
                    </button>
                </div>
 
                {evento.descricao && <p style={{ marginTop: '16px' }}>{evento.descricao}</p>}
 
                <p style={{ margin: '6px 0' }}><strong>Data:</strong> {formatarData(evento.data_evento)}</p>
                <p style={{ margin: '6px 0' }}>
                    <strong>Local:</strong>{' '}
                    {evento.local_id ? (
                        <Link to={`/locais/${evento.local_id}`} style={{ color: '#8F9C3B', fontWeight: 'bold' }}>
                            {evento.local_nome}
                        </Link>
                    ) : 'Não informado'}
                    {evento.local_endereco && ` — ${evento.local_endereco}`}
                </p>
                <p style={{ margin: '6px 0' }}>
                    <strong>Organizador:</strong>{' '}
                    {[evento.organizador_nome, evento.organizador_sobrenome].filter(Boolean).join(' ') || 'Não informado'}
                </p>
                <p style={{ margin: '6px 0' }}>
                    <strong>Presenças confirmadas:</strong> {totalInscritos}
                    {evento.local_capacidade ? ` de ${evento.local_capacidade} lugares` : ''}
                </p>
            </div>
 
            {/* Artistas do evento */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <h3 style={{ marginTop: 0, color: '#1F3318' }}>Artistas</h3>
 
                {artistas.length === 0 && <p style={{ color: '#555' }}>Nenhum artista vinculado a este evento.</p>}
 
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {artistas.map((artista) => (
                        <div
                            key={artista.usuario_id}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '10px 12px',
                                borderRadius: '8px',
                                backgroundColor: '#f6f4ea',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                {artista.imagem_url ? (
                                    <img
                                        src={`${URL_API}${artista.imagem_url}`}
                                        alt={`Foto de perfil de ${artista.nome}`}
                                        style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                                    />
                                ) : (
                                    <div
                                        aria-label="Artista sem foto"
                                        style={{ width: 42, height: 42, borderRadius: '50%', backgroundColor: '#e8eadb', color: '#1F3318', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 'bold', flexShrink: 0 }}
                                    >
                                        {[artista.nome, artista.sobrenome].filter(Boolean).map((parte) => parte[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                )}
                                <div style={{ minWidth: 0 }}>
                                    <Link to={`/artistas/${artista.usuario_id}`} style={{ color: '#1F3318', fontWeight: 'bold' }}>
                                        {artista.nome} {artista.sobrenome}
                                    </Link>
                                    {artista.tipo_arte && <span style={{ color: '#555' }}> • {artista.tipo_arte}</span>}
                                </div>
                            </div>
 
                            {ehOrganizador && (
                                <button
                                    onClick={() => desvincularArtista(artista.usuario_id)}
                                    style={{
                                        backgroundColor: '#d9534f',
                                        color: 'white',
                                        border: 'none',
                                        padding: '6px 10px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                    }}
                                >
                                    Remover
                                </button>
                            )}
                        </div>
                    ))}
                </div>
 
                {ehOrganizador && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                        <select
                            value={artistaSelecionado}
                            onChange={(e) => setArtistaSelecionado(e.target.value)}
                            style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: '#fff' }}
                        >
                            <option value="">Adicionar artista ao evento...</option>
                            {artistasDisponiveis.map((a) => (
                                <option key={a.usuario_id} value={a.usuario_id}>
                                    {a.nome} {a.sobrenome} ({a.tipo_arte})
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={vincularArtista}
                            disabled={!artistaSelecionado}
                            style={{
                                backgroundColor: '#8F9C3B',
                                color: 'white',
                                border: 'none',
                                padding: '10px 16px',
                                borderRadius: '6px',
                                cursor: artistaSelecionado ? 'pointer' : 'not-allowed',
                                fontWeight: 'bold',
                            }}
                        >
                            Adicionar
                        </button>
                    </div>
                )}
            </div>
 
            {/* Mapa com o local do evento */}
            {temCoordenadas && (
                <div style={{ height: '350px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '2px solid #8F9C3B' }}>
                    <MapContainer
                        center={[Number(evento.local_latitude), Number(evento.local_longitude)]}
                        zoom={15}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={[Number(evento.local_latitude), Number(evento.local_longitude)]}>
                            <Popup>
                                <strong>{evento.local_nome}</strong>
                                <br />
                                {evento.local_endereco}
                            </Popup>
                        </Marker>
                    </MapContainer>
                </div>
            )}
        </div>
    );
}
 
export default EventoDetalhe;
 
