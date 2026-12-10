
import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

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

    // Coordenadas centrais de Pelotas
    const posicaoCentral = [-31.7654, -52.3376];

    // Exibe somente eventos que possuem coordenadas válidas
    const eventosComCoordenadas = eventos.filter((evento) =>
        evento.local_latitude != null &&
        evento.local_longitude != null &&
        Number.isFinite(Number(evento.local_latitude)) &&
        Number.isFinite(Number(evento.local_longitude))
    );

    return (
        <div style={{ padding: '20px' }}>
            <h2>Mapa de Eventos Culturais</h2>
            <p>
                Explore os eventos culturais disponíveis na região
                diretamente no mapa interativo.
            </p>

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

                    {eventosComCoordenadas.map((evento) => (
                        <Marker
                            key={evento.id}
                            position={[
                                Number(evento.local_latitude),
                                Number(evento.local_longitude)
                            ]}
                        >
                            <Popup>
                                <div style={{ minWidth: '180px' }}>
                                    <strong>{evento.nome}</strong>

                                    <p style={{ margin: '8px 0 4px' }}>
                                        <strong>Data:</strong>{' '}
                                        {evento.data_evento ? new Date(`${evento.data_evento}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada'}
                                    </p>

                                    <p style={{ margin: '4px 0' }}>
                                    <strong>Endereço:</strong>{' '}
                                    {evento.local_endereco || 'Não informado'}
                                    </p>

                                    <Link to={`/eventos/${evento.id}`} style={{ fontWeight: 'bold' }}>
                                        Ver detalhes do evento →
                                    </Link>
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
