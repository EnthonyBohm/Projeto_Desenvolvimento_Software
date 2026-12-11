import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { api } from '../services/api';
 
// Edição de local: /locais/:id/editar   (rota protegida com RotaOrganizador no App.jsx)
//   GET /locais/{id}                       -> preenche o formulário
//   GET /locais/geocodificar?endereco=...  -> verifica o endereço novo (só se ele mudou)
//   PUT /locais/{id}                       -> { nome, endereco, capacidade }
// O back só refaz as coordenadas quando o endereço muda.
 
const estiloInput = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' };
const estiloLabel = { display: 'block', marginBottom: '5px', fontWeight: 'bold' };
 
function EditarLocal() {
    const { id } = useParams();
    const navigate = useNavigate();
 
    const [nome, setNome] = useState('');
    const [endereco, setEndereco] = useState('');
    const [enderecoOriginal, setEnderecoOriginal] = useState('');
    const [capacidade, setCapacidade] = useState('');
 
    const [verificacao, setVerificacao] = useState(null);
    const [verificando, setVerificando] = useState(false);
    const [erroVerificacao, setErroVerificacao] = useState('');
 
    const [carregando, setCarregando] = useState(true);
    const [naoEncontrado, setNaoEncontrado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [mensagem, setMensagem] = useState('');
 
    useEffect(() => {
        api.get(`/locais/${id}`)
            .then((res) => {
                const l = res.data;
                setNome(l.nome || '');
                setEndereco(l.endereco || '');
                setEnderecoOriginal(l.endereco || '');
                setCapacidade(l.capacidade != null ? String(l.capacidade) : '');
            })
            .catch((err) => {
                if (err.response?.status === 404) setNaoEncontrado(true);
                console.error('Erro ao carregar local:', err);
            })
            .finally(() => setCarregando(false));
    }, [id]);
 
    const enderecoMudou = endereco.trim() !== enderecoOriginal.trim();
 
    const alterarEndereco = (valor) => {
        setEndereco(valor);
        setVerificacao(null);
        setErroVerificacao('');
    };
 
    const verificarEndereco = async () => {
        setVerificando(true);
        setErroVerificacao('');
        setVerificacao(null);
        try {
            const res = await api.get('/locais/geocodificar', { params: { endereco: endereco.trim() } });
            setVerificacao(res.data);
        } catch (error) {
            const status = error.response?.status;
            if (status === 404) setErroVerificacao('Endereço não encontrado. Confira a rua, o número e a cidade.');
            else if (status === 503) setErroVerificacao('O serviço de mapas está indisponível agora. Tente novamente.');
            else setErroVerificacao(error.response?.data?.erro || 'Não foi possível verificar o endereço.');
        } finally {
            setVerificando(false);
        }
    };
 
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensagem('');
 
        const capacidadeNumero = Number(capacidade);
        if (!Number.isInteger(capacidadeNumero) || capacidadeNumero <= 0) {
            setMensagem('Informe uma capacidade inteira e positiva.');
            return;
        }
        if (enderecoMudou && !verificacao) {
            setMensagem('O endereço mudou: verifique-o antes de salvar.');
            return;
        }
 
        setEnviando(true);
        try {
            await api.put(`/locais/${id}`, {
                nome: nome.trim(),
                endereco: endereco.trim(),
                capacidade: capacidadeNumero,
            });
            navigate(`/locais/${id}`);
        } catch (error) {
            console.error('Erro ao editar local:', error.response || error);
            const status = error.response?.status;
            if (status === 400) setMensagem('Dados inválidos. Verifique os campos.');
            else if (status === 403) setMensagem('Apenas organizadores podem editar locais.');
            else setMensagem(error.response?.data?.erro || 'Não foi possível salvar as alterações.');
        } finally {
            setEnviando(false);
        }
    };
 
    if (carregando) return <p>A carregar local...</p>;
 
    if (naoEncontrado) {
        return (
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
                <h2 style={{ marginTop: 0 }}>Local não encontrado</h2>
                <Link to="/artistas-locais" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Artistas & Locais</Link>
            </div>
        );
    }
 
    const podeSalvar = !enviando && (!enderecoMudou || Boolean(verificacao));
 
    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <Link to={`/locais/${id}`} style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para o local</Link>
            <h2>Editar Local</h2>
 
            {mensagem && (
                <div style={{ padding: '10px', marginBottom: '15px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '6px' }}>
                    {mensagem}
                </div>
            )}
 
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={estiloLabel}>Nome do local:</label>
                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} required style={estiloInput} />
                </div>
 
                <div>
                    <label style={estiloLabel}>Endereço:</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input
                            type="text"
                            value={endereco}
                            onChange={(e) => alterarEndereco(e.target.value)}
                            maxLength={255}
                            required
                            style={{ ...estiloInput, flex: 1, border: verificacao ? '2px solid #8F9C3B' : '1px solid #ccc' }}
                        />
                        {enderecoMudou && (
                            <button
                                type="button"
                                onClick={verificarEndereco}
                                disabled={verificando}
                                style={{ padding: '10px 14px', backgroundColor: '#1F3318', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: verificando ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}
                            >
                                {verificando ? 'Verificando...' : 'Verificar endereço'}
                            </button>
                        )}
                    </div>
                    {enderecoMudou && !verificacao && !erroVerificacao && (
                        <small style={{ color: '#856404' }}>O endereço mudou: clique em "Verificar endereço" antes de salvar.</small>
                    )}
 
                    {erroVerificacao && (
                        <div style={{ padding: '10px', marginTop: '8px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '6px' }}>
                            {erroVerificacao}
                        </div>
                    )}
 
                    {verificacao && (
                        <div style={{ marginTop: '10px' }}>
                            <div style={{ padding: '10px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '6px', marginBottom: '8px' }}>
                                <strong>Endereço encontrado:</strong> {verificacao.enderecoEncontrado}
                            </div>
                            <div style={{ height: '220px', borderRadius: '10px', overflow: 'hidden', border: '2px solid #8F9C3B' }}>
                                <MapContainer
                                    key={`${verificacao.latitude},${verificacao.longitude}`}
                                    center={[verificacao.latitude, verificacao.longitude]}
                                    zoom={16}
                                    style={{ height: '100%', width: '100%' }}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    />
                                    <Marker position={[verificacao.latitude, verificacao.longitude]} />
                                </MapContainer>
                            </div>
                        </div>
                    )}
                </div>
 
                <div>
                    <label style={estiloLabel}>Capacidade máxima:</label>
                    <input type="number" value={capacidade} onChange={(e) => setCapacidade(e.target.value)} min="1" step="1" required style={estiloInput} />
                </div>
 
                <button
                    type="submit"
                    disabled={!podeSalvar}
                    style={{ padding: '12px', backgroundColor: podeSalvar ? '#8F9C3B' : '#b5b5b5', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: podeSalvar ? 'pointer' : 'not-allowed', fontSize: '16px' }}
                >
                    {enviando ? 'Salvando...' : 'Salvar Alterações'}
                </button>
            </form>
        </div>
    );
}
 
export default EditarLocal;
 
