import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';
 
// Página de detalhe de um local: /locais/:id
// Endpoints usados:
//   GET    /locais/{id}                       -> Local { localId, nome, endereco, capacidade, latitude, longitude }
//   GET    /locais/{id}/eventos               -> lista de EventoDTO deste local
//   GET    /usuarios/{userId}/locais          -> locais que o usuário segue
//   POST   /usuarios/{userId}/locais/{id}     -> seguir local          (precisa de login)
//   DELETE /usuarios/{userId}/locais/{id}     -> deixar de seguir      (precisa de login)
 
function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}
 
function LocalDetalhe() {
    const { id } = useParams();
    const navigate = useNavigate();
 
    const [local, setLocal] = useState(null);
    const [eventos, setEventos] = useState([]);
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
 
        api.get(`/locais/${id}`)
            .then((res) => setLocal(res.data))
            .catch((err) => {
                if (err.response?.status === 404) setNaoEncontrado(true);
                console.error('Erro ao carregar local:', err);
            })
            .finally(() => setCarregando(false));
 
        api.get(`/locais/${id}/eventos`)
            .then((res) => setEventos(res.data))
            .catch((err) => console.error('Erro ao carregar eventos do local:', err));
    }, [id]);
 
    // Verifica se o usuário logado já segue este local
    useEffect(() => {
        if (!sessao?.userId) {
            setSeguindo(false);
            return;
        }
 
        api.get(`/usuarios/${sessao.userId}/locais`)
            .then((res) => setSeguindo(res.data.some((l) => String(l.localId) === String(id))))
            .catch((err) => console.error('Erro ao verificar locais seguidos:', err));
    }, [sessao?.userId, id]);
 
    const alternarSeguir = async () => {
        if (!sessao?.userId) {
            alert('Precisa iniciar sessão para seguir um local.');
            navigate('/login');
            return;
        }
 
        try {
            if (seguindo) {
                await api.delete(`/usuarios/${sessao.userId}/locais/${id}`);
                setSeguindo(false);
            } else {
                await api.post(`/usuarios/${sessao.userId}/locais/${id}`);
                setSeguindo(true);
            }
        } catch (error) {
            const status = error.response?.status;
            console.error('Erro ao seguir local:', error.response || error);
 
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
        const aviso = eventos.length > 0
            ? `Remover este local? ${eventos.length} evento(s) deste local também serão apagados, junto com as presenças confirmadas e os artistas vinculados.`
            : 'Remover este local?';
        if (!window.confirm(aviso)) return;
 
        try {
            await api.delete(`/locais/${id}`);
            navigate('/artistas-locais');
        } catch (error) {
            console.error('Erro ao remover:', error.response || error);
            const status = error.response?.status;
            if (status === 403) alert('Apenas organizadores podem remover locais.');
            else if (status === 401) { alert('A sua sessão expirou. Inicie sessão novamente.'); navigate('/login'); }
            else alert(error.response?.data?.erro || 'Não foi possível remover.');
        }
    };
 
    if (carregando) {
        return <p>A carregar local...</p>;
    }
 
    if (naoEncontrado || !local) {
        return (
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
                <h2 style={{ marginTop: 0 }}>Local não encontrado</h2>
                <Link to="/artistas-locais" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Artistas & Locais</Link>
            </div>
        );
    }
 
    const temCoordenadas =
        local.latitude != null &&
        local.longitude != null &&
        Number.isFinite(Number(local.latitude)) &&
        Number.isFinite(Number(local.longitude));
 
    // Próximos eventos primeiro
    const eventosOrdenados = [...eventos].sort((a, b) =>
        String(a.data_evento).localeCompare(String(b.data_evento))
    );
 
    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Link to="/artistas-locais" style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para Artistas & Locais</Link>
 
            {/* Ações do organizador */}
            {ehOrganizador && (
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <Link
                        to={`/locais/${id}/editar`}
                        style={{ backgroundColor: '#1F3318', color: 'white', textDecoration: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold' }}
                    >
                        Editar Local
                    </Link>
                    <button
                        onClick={remover}
                        style={{ backgroundColor: '#d9534f', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Remover Local
                    </button>
                </div>
            )}
 
            {/* Dados do local */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, color: '#1F3318' }}>{local.nome}</h2>
 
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
                        {seguindo ? 'Seguindo ✓' : 'Seguir Local'}
                    </button>
                </div>
 
                <p style={{ margin: '12px 0 6px 0' }}><strong>Endereço:</strong> {local.endereco || 'Não informado'}</p>
                {local.capacidade && (
                    <p style={{ margin: '6px 0' }}><strong>Capacidade:</strong> {local.capacidade} pessoas</p>
                )}
                {!temCoordenadas && (
                    <small style={{ color: '#856404' }}>
                        Este local não tem coordenadas, por isso não aparece no mapa.
                    </small>
                )}
            </div>
 
            {/* Mapa */}
            {temCoordenadas && (
                <div style={{ height: '350px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '2px solid #8F9C3B' }}>
                    <MapContainer
                        center={[Number(local.latitude), Number(local.longitude)]}
                        zoom={16}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={[Number(local.latitude), Number(local.longitude)]}>
                            <Popup>
                                <strong>{local.nome}</strong>
                                <br />
                                {local.endereco}
                            </Popup>
                        </Marker>
                    </MapContainer>
                </div>
            )}
 
            {/* Eventos neste local */}
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, color: '#1F3318' }}>Eventos neste local</h3>
 
                    {/* Só organizadores veem o botão de cadastrar evento neste local */}
                    {ehOrganizador && (
                        <Link
                            to={`/locais/${id}/novo-evento`}
                            style={{
                                backgroundColor: '#8F9C3B',
                                color: 'white',
                                textDecoration: 'none',
                                padding: '8px 14px',
                                borderRadius: '6px',
                                fontWeight: 'bold',
                            }}
                        >
                            + Adicionar Evento
                        </Link>
                    )}
                </div>
 
                {eventosOrdenados.length === 0 && <p style={{ color: '#555' }}>Nenhum evento cadastrado neste local.</p>}
 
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
                                Data: {formatarData(evento.data_evento)} • Estado: <strong>{evento.status_evento || 'ativo'}</strong>
                            </small>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
 
export default LocalDetalhe;
 
