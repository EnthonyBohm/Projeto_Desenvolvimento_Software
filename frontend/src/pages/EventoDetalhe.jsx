import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { api } from '../services/api';

const cardStyle = { backgroundColor: 'white', padding: '15px', borderRadius: '10px' };

function EventoDetalhe() {
    const { id } = useParams();
    const [evento, setEvento] = useState(null);
    const [artistas, setArtistas] = useState([]);
    const [aba, setAba] = useState('artistas');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get(`/eventos/${id}`),
            api.get(`/eventos/${id}/artistas`)
        ])
            .then(([resEvento, resArtistas]) => {
                setEvento(resEvento.data);
                setArtistas(resArtistas.data);
            })
            .catch((err) => {
                console.error('Erro ao carregar evento:', err);
                setErro(err.response?.status === 404
                    ? 'Evento não encontrado.'
                    : 'Não foi possível carregar o evento.');
            })
            .finally(() => setCarregando(false));
    }, [id]);

    if (carregando) return <p>A carregar evento...</p>;
    if (erro) return <p>{erro} <Link to="/">Voltar ao mapa</Link></p>;

    const temCoordenadas =
        evento.local_latitude != null &&
        evento.local_longitude != null &&
        Number.isFinite(Number(evento.local_latitude)) &&
        Number.isFinite(Number(evento.local_longitude));

    const estiloAba = (nome) => ({
        padding: '8px 18px',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: 'bold',
        color: 'white',
        backgroundColor: aba === nome ? '#1F3318' : '#8F9C3B'
    });

    return (
        <div>
            <Link to="/" style={{ color: '#1F3318' }}>← Voltar ao mapa</Link>

            {/* Informações gerais do evento */}
            <div style={{ ...cardStyle, margin: '15px 0' }}>
                <h2 style={{ margin: '0 0 8px 0', color: '#1F3318' }}>{evento.nome}</h2>
                {evento.descricao && <p style={{ margin: '0 0 8px 0' }}>{evento.descricao}</p>}
                <p style={{ margin: '4px 0' }}>
                    <strong>Data:</strong>{' '}
                    {evento.data_evento
                        ? new Date(`${evento.data_evento}T00:00:00`).toLocaleDateString('pt-BR')
                        : 'Não informada'}
                </p>
                <p style={{ margin: '4px 0' }}>
                    <strong>Estado:</strong> {evento.status_evento || 'ativo'}
                </p>
                <p style={{ margin: '4px 0' }}>
                    <strong>Organizador:</strong> {evento.organizador_nome} {evento.organizador_sobrenome}
                </p>
            </div>

            {/* Abas */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                <button style={estiloAba('artistas')} onClick={() => setAba('artistas')}>
                    Artistas ({artistas.length})
                </button>
                <button style={estiloAba('local')} onClick={() => setAba('local')}>
                    Local
                </button>
            </div>

            {/* Aba Artistas */}
            {aba === 'artistas' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {artistas.length === 0 && <p>Nenhum artista vinculado a este evento ainda.</p>}
                    {artistas.map((artista) => (
                        <div key={artista.artista_id} style={cardStyle}>
                            <h3 style={{ margin: '0 0 5px 0', color: '#1F3318' }}>
                                {artista.nome_artistico}
                            </h3>
                            {artista.tipo_arte && <p style={{ margin: 0 }}><strong>Área artística:</strong> {artista.tipo_arte}</p>}
                            {artista.sub_genero && <p style={{ margin: '5px 0 0 0' }}><strong>Subgênero:</strong> {artista.sub_genero}</p>}
                            {artista.descricao && <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>{artista.descricao}</p>}
                        </div>
                    ))}
                </div>
            )}

            {/* Aba Local */}
            {aba === 'local' && (
                <div style={cardStyle}>
                    <h3 style={{ margin: '0 0 8px 0', color: '#1F3318' }}>{evento.local_nome}</h3>
                    {evento.local_endereco && <p style={{ margin: '4px 0' }}><strong>Endereço:</strong> {evento.local_endereco}</p>}
                    {evento.local_capacidade && <p style={{ margin: '4px 0' }}><strong>Capacidade:</strong> {evento.local_capacidade} pessoas</p>}

                    {temCoordenadas && (
                        <div style={{ height: '300px', marginTop: '12px', borderRadius: '10px', overflow: 'hidden' }}>
                            <MapContainer
                                center={[Number(evento.local_latitude), Number(evento.local_longitude)]}
                                zoom={15}
                                style={{ height: '100%', width: '100%' }}
                            >
                                <TileLayer
                                    attribution='&copy; OpenStreetMap contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <Marker position={[Number(evento.local_latitude), Number(evento.local_longitude)]} />
                            </MapContainer>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default EventoDetalhe;
