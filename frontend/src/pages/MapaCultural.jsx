import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { api } from '../services/api';

const URL_API = 'http://localhost:8080';

// Coordenadas centrais de Pelotas
const posicaoCentral = [-31.7654, -52.3376];

function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}

function MapaCultural() {
    const [eventos, setEventos] = useState([]);

    useEffect(() => {
        api.get('/eventos')
            .then((response) => {
                setEventos(response.data);
            })
            .catch((error) => {
                console.error("Erro ao carregar eventos para o mapa:", error);
            });
    }, []);

    // Exibe somente eventos que possuem coordenadas válidas
    const eventosComCoordenadas = eventos.filter((evento) =>
        evento.local_latitude != null &&
        evento.local_longitude != null &&
        Number.isFinite(Number(evento.local_latitude)) &&
        Number.isFinite(Number(evento.local_longitude))
    );

    // Agrupa os eventos pela coordenada
    const grupos = Object.values(
        eventosComCoordenadas.reduce((acc, evento) => {
            const lat = Number(evento.local_latitude);
            const lng = Number(evento.local_longitude);
            const chave = `${lat.toFixed(5)},${lng.toFixed(5)}`;

            if (!acc[chave]) {
                acc[chave] = { chave, posicao: [lat, lng], locais: new Set(), eventos: [] };
            }
            acc[chave].locais.add(evento.local_nome || evento.local_endereco || 'Local');
            acc[chave].eventos.push(evento);
            return acc;
        }, {})
    );

    const eventosSemCoordenadas = eventos.length - eventosComCoordenadas.length;

    return (
        <div style={{ padding: '20px' }}>
            <h2>Mapa de Eventos Culturais</h2>
            <p>
                Explore os eventos culturais disponíveis na região
                diretamente no mapa interativo.
            </p>

            {eventosSemCoordenadas > 0 && (
                <div style={{ padding: '10px', borderRadius: '6px', backgroundColor: '#fff3cd', color: '#856404' }}>
                    {eventosSemCoordenadas} evento(s) não aparecem no mapa porque o local não tem coordenadas.
                </div>
            )}

            <div style={{
                height: '500px',
                width: '100%',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '2px solid #8F9C3B',
                marginTop: '20px'
            }}>
                <MapContainer
                    center={posicaoCentral}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {grupos.map((grupo) => (
                        <Marker key={grupo.chave} position={grupo.posicao}>
                            <Popup>
                                <div style={{ minWidth: '220px' }}>
                                    <Link
                                        to={`/locais/${grupo.eventos[0].local_id}`}
                                        style={{
                                            color: '#1F3318',
                                            fontWeight: 'bold',
                                            fontSize: '14px',
                                            textDecoration: 'underline',
                                        }}
                                    >
                                        {[...grupo.locais].join(' / ')}
                                    </Link>
                                    <p style={{ margin: '4px 0 8px', color: '#555', fontSize: '12px' }}>
                                        {grupo.eventos[0].local_endereco || 'Endereço não informado'}
                                    </p>

                                    {grupo.eventos.map((evento) => (
                                        <div
                                            key={evento.id}
                                            style={{
                                                borderTop: '1px solid #eee',
                                                padding: '8px 0',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '4px',
                                            }}
                                        >
                                            {evento.imagem_url && <img src={`${URL_API}${evento.imagem_url}`} alt={`Imagem de ${evento.nome}`} style={{ width: '100%', maxHeight: 110, objectFit: 'cover', borderRadius: 6 }} />}
                                            <strong style={{ color: '#1F3318', fontSize: '13px' }}>{evento.nome}</strong>
                                            <small style={{ color: '#555' }}>Data: {formatarData(evento.data_evento)}</small>
                                            <Link
                                                to={`/eventos/${evento.id}`}
                                                style={{
                                                    display: 'inline-block',
                                                    marginTop: '4px',
                                                    backgroundColor: '#8F9C3B',
                                                    color: 'white',
                                                    textDecoration: 'none',
                                                    padding: '5px 10px',
                                                    borderRadius: '5px',
                                                    fontWeight: 'bold',
                                                    fontSize: '12px',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                Ir para o evento →
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
        </div>
    );
}

export default MapaCultural;