import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { api } from '../services/api';
 
// Coordenadas centrais de Pelotas
const posicaoCentral = [-31.7654, -52.3376];
 
function formatarData(data) {
    return data ? new Date(`${data}T00:00:00`).toLocaleDateString('pt-BR') : 'Não informada';
}
 
// Ajusta o zoom do mapa para que TODOS os marcadores fiquem visíveis.
// Sem isso o mapa fica preso em Pelotas (zoom 13) e um local geocodificado
// em outra cidade fica fora da tela.
function AjustarZoom({ posicoes }) {
    const map = useMap();
 
    useEffect(() => {
        if (posicoes.length === 0) return;
 
        if (posicoes.length === 1) {
            map.setView(posicoes[0], 15);
        } else {
            map.fitBounds(posicoes, { padding: [40, 40] });
        }
    }, [map, posicoes]);
 
    return null;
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
 
    // Agrupa os eventos pela coordenada. Eventos no mesmo local (ou em locais
    // que o geocoding colocou no mesmo ponto) viram UM marcador com todos os
    // eventos no popup, em vez de vários marcadores empilhados um sobre o outro.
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
 
    const posicoes = grupos.map((g) => g.posicao);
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
 
                    <AjustarZoom posicoes={posicoes} />
 
                    {grupos.map((grupo) => (
                        <Marker key={grupo.chave} position={grupo.posicao}>
                            <Popup>
                                <div style={{ minWidth: '200px' }}>
                                    <strong>{[...grupo.locais].join(' / ')}</strong>
                                    <p style={{ margin: '4px 0 8px', color: '#555' }}>
                                        {grupo.eventos[0].local_endereco || 'Endereço não informado'}
                                    </p>
 
                                    {grupo.eventos.map((evento) => (
                                        <div key={evento.id} style={{ borderTop: '1px solid #eee', padding: '6px 0' }}>
                                            <Link to={`/eventos/${evento.id}`} style={{ color: '#1F3318', fontWeight: 'bold' }}>
                                                {evento.nome}
                                            </Link>
                                            <br />
                                            <small>Data: {formatarData(evento.data_evento)}</small>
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
 
