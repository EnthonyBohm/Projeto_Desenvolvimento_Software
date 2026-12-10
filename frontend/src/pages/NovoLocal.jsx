
import { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { api } from '../services/api';

// Fluxo: digitar o endereço -> "Verificar endereço" (GET /locais/geocodificar)
// -> o ponto aparece no mapa -> só então o botão "Cadastrar Local" é liberado.
// Se o endereço for alterado depois de verificado, precisa verificar de novo.

function NovoLocal() {
    const [nome, setNome] = useState('');
    const [endereco, setEndereco] = useState('');
    const [capacidade, setCapacidade] = useState('');

    const [mensagem, setMensagem] = useState('');
    const [tipoMensagem, setTipoMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);

    // Resultado da verificação: { latitude, longitude, enderecoEncontrado } ou null
    const [verificacao, setVerificacao] = useState(null);
    const [verificando, setVerificando] = useState(false);
    const [erroVerificacao, setErroVerificacao] = useState('');

    const alterarEndereco = (valor) => {
        setEndereco(valor);
        // Mudou o texto: a verificação anterior não vale mais
        setVerificacao(null);
        setErroVerificacao('');
    };

    const verificarEndereco = async () => {
        if (!endereco.trim()) {
            setErroVerificacao('Digite um endereço para verificar.');
            return;
        }

        setVerificando(true);
        setErroVerificacao('');
        setVerificacao(null);

        try {
            const resposta = await api.get('/locais/geocodificar', {
                params: { endereco: endereco.trim() }
            });
            setVerificacao(resposta.data);
        } catch (error) {
            const status = error.response?.status;
            console.error('Erro ao verificar endereço:', error.response || error);

            if (status === 404) {
                setErroVerificacao('Endereço não encontrado. Confira a rua, o número e inclua a cidade (ex.: "Rua XV de Novembro, 600, Pelotas").');
            } else if (status === 503) {
                setErroVerificacao('O serviço de mapas está indisponível agora. Tente novamente em instantes.');
            } else {
                setErroVerificacao(error.response?.data?.erro || 'Não foi possível verificar o endereço.');
            }
        } finally {
            setVerificando(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!verificacao) {
            setMensagem('Verifique o endereço antes de cadastrar o local.');
            setTipoMensagem('erro');
            return;
        }

        const capacidadeNumero = Number(capacidade);

        if (!Number.isInteger(capacidadeNumero) || capacidadeNumero <= 0) {
            setMensagem('Informe uma capacidade inteira e positiva.');
            setTipoMensagem('erro');
            return;
        }

        setCarregando(true);
        setMensagem('Cadastrando local...');
        setTipoMensagem('carregando');

        try {
            const novoLocal = {
                nome: nome.trim(),
                endereco: endereco.trim(),
                capacidade: capacidadeNumero
            };

            const resposta = await api.post('/locais', novoLocal);

            const local = resposta.data;

            if (local.latitude == null || local.longitude == null) {
                setMensagem(
                    'Local cadastrado, mas não foi possível identificar suas coordenadas. O local poderá não aparecer corretamente no mapa.'
                );
                setTipoMensagem('aviso');
            } else {
                setMensagem('Local cadastrado com sucesso!');
                setTipoMensagem('sucesso');
            }

            setNome('');
            setEndereco('');
            setCapacidade('');
            setVerificacao(null);

        } catch (error) {
            console.error('Erro ao cadastrar local:', error);

            if (error.response?.status === 400) {
                setMensagem('Dados inválidos. Verifique os campos e tente novamente.');
            } else if (error.response?.status === 409) {
                setMensagem('Este local já está cadastrado.');
            } else if (error.response?.status === 401) {
                setMensagem('Inicie sessão para cadastrar um local.');
            } else {
                setMensagem('Erro ao cadastrar local. Tente novamente.');
            }

            setTipoMensagem('erro');

        } finally {
            setCarregando(false);
        }
    };

    const podeSalvar = Boolean(verificacao) && !carregando;

    return (
        <div style={{
            maxWidth: '600px',
            margin: '0 auto',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
            <h2>Cadastrar Novo Local</h2>

            <p>
                Informe os dados do espaço onde os eventos poderão acontecer.
            </p>

            {mensagem && (
                <div style={{
                    padding: '10px',
                    marginBottom: '15px',
                    backgroundColor:
                        tipoMensagem === 'sucesso' ? '#d4edda' :
                        tipoMensagem === 'aviso' ? '#fff3cd' :
                        tipoMensagem === 'carregando' ? '#e2e3e5' :
                        '#f8d7da',
                    color:
                        tipoMensagem === 'sucesso' ? '#155724' :
                        tipoMensagem === 'aviso' ? '#856404' :
                        tipoMensagem === 'carregando' ? '#383d41' :
                        '#721c24',
                    borderRadius: '6px'
                }}>
                    {mensagem}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                }}
            >
                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        Nome do local:
                    </label>

                    <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        maxLength={100}
                        required
                        placeholder="Ex.: Teatro Guarany"
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        Endereço:
                    </label>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input
                            type="text"
                            value={endereco}
                            onChange={(e) => alterarEndereco(e.target.value)}
                            maxLength={255}
                            required
                            placeholder="Rua, número, bairro, cidade"
                            style={{
                                flex: 1,
                                padding: '10px',
                                borderRadius: '6px',
                                border: verificacao ? '2px solid #8F9C3B' : '1px solid #ccc',
                                boxSizing: 'border-box'
                            }}
                        />

                        <button
                            type="button"
                            onClick={verificarEndereco}
                            disabled={verificando}
                            style={{
                                padding: '10px 14px',
                                backgroundColor: '#1F3318',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: 'bold',
                                cursor: verificando ? 'not-allowed' : 'pointer',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {verificando ? 'Verificando...' : 'Verificar endereço'}
                        </button>
                    </div>

                    <small style={{ color: '#666' }}>
                        Informe um endereço completo, com a cidade, e clique em "Verificar endereço".
                    </small>

                    {erroVerificacao && (
                        <div style={{ padding: '10px', marginTop: '8px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '6px' }}>
                            {erroVerificacao}
                        </div>
                    )}

                    {verificacao && (
                        <div style={{ marginTop: '10px' }}>
                            <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '6px', marginBottom: '8px' }}>
                                <strong>Endereço encontrado:</strong>{' '}
                                {verificacao.enderecoEncontrado || `${verificacao.latitude}, ${verificacao.longitude}`}
                                <br />
                                <small>Confira no mapa se o ponto está no lugar certo. Se não estiver, ajuste o endereço e verifique de novo.</small>
                            </div>

                            <div style={{ height: '250px', width: '100%', borderRadius: '10px', overflow: 'hidden', border: '2px solid #8F9C3B' }}>
                                <MapContainer
                                    // key força o mapa a recentralizar quando o ponto muda
                                    key={`${verificacao.latitude},${verificacao.longitude}`}
                                    center={[verificacao.latitude, verificacao.longitude]}
                                    zoom={16}
                                    style={{ height: '100%', width: '100%' }}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <Marker position={[verificacao.latitude, verificacao.longitude]}>
                                        <Popup>{nome || 'Novo local'}</Popup>
                                    </Marker>
                                </MapContainer>
                            </div>
                        </div>
                    )}
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        Capacidade máxima:
                    </label>

                    <input
                        type="number"
                        value={capacidade}
                        onChange={(e) => setCapacidade(e.target.value)}
                        min="1"
                        step="1"
                        required
                        placeholder="Ex.: 250"
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={!podeSalvar}
                    title={verificacao ? '' : 'Verifique o endereço primeiro'}
                    style={{
                        padding: '12px',
                        backgroundColor: podeSalvar ? '#8F9C3B' : '#b5b5b5',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        cursor: podeSalvar ? 'pointer' : 'not-allowed',
                        fontSize: '16px'
                    }}
                >
                    {carregando ? 'Cadastrando...' : verificacao ? 'Cadastrar Local' : 'Verifique o endereço para cadastrar'}
                </button>
            </form>
        </div>
    );
}

export default NovoLocal;
