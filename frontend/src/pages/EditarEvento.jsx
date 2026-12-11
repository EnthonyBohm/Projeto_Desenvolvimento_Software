import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import ImagemUpload from '../components/ImagemUpload';
 
// Edição de evento: /eventos/:id/editar   (rota protegida com RotaOrganizador no App.jsx)
//   GET /eventos/{id}  -> preenche o formulário
//   GET /locais        -> opções do select de local
//   PUT /eventos/{id}  -> { nome, dataEvento, statusEvento, descricao, localId, organizadorId }
// O organizador do evento é mantido (organizador_id que veio do GET).
 
const estiloInput = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' };
const estiloLabel = { display: 'block', marginBottom: '5px', fontWeight: 'bold' };
 
function EditarEvento() {
    const { id } = useParams();
    const navigate = useNavigate();
 
    const [nome, setNome] = useState('');
    const [dataEvento, setDataEvento] = useState('');
    const [statusEvento, setStatusEvento] = useState('ativo');
    const [descricao, setDescricao] = useState('');
    const [imagemUrl, setImagemUrl] = useState(null);
    const [localId, setLocalId] = useState('');
    const [organizadorId, setOrganizadorId] = useState(null);
    const [locais, setLocais] = useState([]);
 
    const [carregando, setCarregando] = useState(true);
    const [naoEncontrado, setNaoEncontrado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [mensagem, setMensagem] = useState('');
 
    useEffect(() => {
        api.get(`/eventos/${id}`)
            .then((res) => {
                const ev = res.data;
                setNome(ev.nome || '');
                setDataEvento(ev.data_evento || '');
                setStatusEvento(ev.status_evento || 'ativo');
                setDescricao(ev.descricao || '');
                setImagemUrl(ev.imagem_url || null);
                setLocalId(ev.local_id != null ? String(ev.local_id) : '');
                setOrganizadorId(ev.organizador_id);
            })
            .catch((err) => {
                if (err.response?.status === 404) setNaoEncontrado(true);
                console.error('Erro ao carregar evento:', err);
            })
            .finally(() => setCarregando(false));
 
        api.get('/locais')
            .then((res) => setLocais(res.data))
            .catch((err) => console.error('Erro ao buscar locais:', err));
    }, [id]);
 
    const handleSubmit = async (e) => {
        e.preventDefault();
        setEnviando(true);
        setMensagem('');
 
        try {
            await api.put(`/eventos/${id}`, {
                nome: nome.trim(),
                dataEvento,
                statusEvento,
                descricao,
                localId: parseInt(localId),
                organizadorId,
            });
            navigate(`/eventos/${id}`);
        } catch (error) {
            console.error('Erro ao editar evento:', error.response || error);
            const status = error.response?.status;
            if (status === 400) setMensagem('Dados inválidos. Lembre que a data não pode ser anterior a hoje.');
            else if (status === 409) setMensagem(error.response?.data?.erro || 'Já existe um evento com este nome neste local.');
            else if (status === 403) setMensagem('Apenas organizadores podem editar eventos.');
            else setMensagem(error.response?.data?.erro || 'Não foi possível salvar as alterações.');
        } finally {
            setEnviando(false);
        }
    };
 
    if (carregando) return <p>A carregar evento...</p>;
 
    if (naoEncontrado) {
        return (
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
                <h2 style={{ marginTop: 0 }}>Evento não encontrado</h2>
                <Link to="/Eventos" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Eventos</Link>
            </div>
        );
    }
 
    const hoje = new Date().toLocaleDateString('en-CA');
 
    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <Link to={`/eventos/${id}`} style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para o evento</Link>
            <h2>Editar Evento</h2>
 
            {mensagem && (
                <div style={{ padding: '10px', marginBottom: '15px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '6px' }}>
                    {mensagem}
                </div>
            )}
 
            <ImagemUpload tipo="eventos" id={id} imagemUrl={imagemUrl} onChange={setImagemUrl} />

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={estiloLabel}>Nome do Evento:</label>
                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} required style={estiloInput} />
                </div>
 
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={estiloLabel}>Data do Evento:</label>
                        <input type="date" value={dataEvento} min={hoje} onChange={(e) => setDataEvento(e.target.value)} required style={estiloInput} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={estiloLabel}>Status:</label>
                        <select value={statusEvento} onChange={(e) => setStatusEvento(e.target.value)} style={{ ...estiloInput, backgroundColor: '#fff' }}>
                            <option value="ativo">Ativo</option>
                            <option value="cancelado">Cancelado</option>
                            <option value="encerrado">Encerrado</option>
                        </select>
                    </div>
                </div>
 
                <div>
                    <label style={estiloLabel}>Local:</label>
                    <select value={localId} onChange={(e) => setLocalId(e.target.value)} required style={{ ...estiloInput, backgroundColor: '#fff' }}>
                        <option value="">Selecione um local...</option>
                        {locais.map((local) => (
                            <option key={local.localId} value={local.localId}>
                                {local.nome}
                            </option>
                        ))}
                    </select>
                </div>
 
                <div>
                    <label style={estiloLabel}>Descrição:</label>
                    <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows="3" style={estiloInput} />
                </div>
 
                <button
                    type="submit"
                    disabled={enviando}
                    style={{ padding: '12px', backgroundColor: '#8F9C3B', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: enviando ? 'not-allowed' : 'pointer', fontSize: '16px' }}
                >
                    {enviando ? 'Salvando...' : 'Salvar Alterações'}
                </button>
            </form>
        </div>
    );
}
 
export default EditarEvento;
 
