import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

function ArtistasLocais() {
    const [artistas, setArtistas] = useState([]);
    const [locais, setLocais] = useState([]);

    useEffect(() => {
        api.get('/artistas')
            .then((res) => setArtistas(res.data))
            .catch((err) => console.error('Erro ao carregar artistas:', err));

        api.get('/locais')
            .then((res) => setLocais(res.data))
            .catch((err) => console.error('Erro ao carregar locais:', err));
    }, []);

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
            {/* Coluna de Artistas */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h2 style={{ margin: 0 }}>Artistas Cadastrados</h2>
                    <Link to="/cadastro-artista" style={{
                        display: 'inline-block',
                        backgroundColor: '#8F9C3B',
                        color: 'white',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontSize: '14px'
                    }}>
                        + Cadastrar Artista
                    </Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {artistas.map((artista) => (
                        // ArtistaDTO do Spring: o id do artista é usuario_id
                        <Link
                            key={artista.usuario_id}
                            to={`/artistas/${artista.usuario_id}`}
                            style={{
                                backgroundColor: 'white',
                                padding: '15px',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                color: 'inherit',
                                display: 'block'
                            }}
                        >
                            <h3 style={{ margin: '0 0 5px 0', color: '#1F3318' }}>
                                {[artista.nome, artista.sobrenome].filter(Boolean).join(' ')}
                            </h3>
                            {artista.tipo_arte && <p style={{ margin: 0 }}><strong>Área artística:</strong> {artista.tipo_arte}</p>}
                            {artista.sub_genero && <p style={{ margin: '5px 0 0 0' }}><strong>Subgênero:</strong> {artista.sub_genero}</p>}
                            {artista.descricao && <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>{artista.descricao}</p>}
                        </Link>
                    ))}
                </div>
            </div>

            {/* Coluna de Locais */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h2 style={{ margin: 0 }}>Locais Culturais</h2>
                    <Link to="/cadastro-local" style={{
                        display: 'inline-block',
                        backgroundColor: '#8F9C3B',
                        color: 'white',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontSize: '14px'
                    }}>
                        + Cadastrar Local
                    </Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {locais.map((local) => (
                        // Entidade Local do Spring: o id do local é localId
                        <Link
                            key={local.localId}
                            to={`/locais/${local.localId}`}
                            style={{
                                backgroundColor: 'white',
                                padding: '15px',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                color: 'inherit',
                                display: 'block'
                            }}
                        >
                            <h3 style={{ margin: '0 0 5px 0', color: '#1F3318' }}>{local.nome}</h3>
                            {local.endereco && <p style={{ margin: 0 }}><strong>Endereço:</strong> {local.endereco}</p>}
                            {local.capacidade && <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}><strong>Capacidade:</strong> {local.capacidade} pessoas</p>}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default ArtistasLocais;