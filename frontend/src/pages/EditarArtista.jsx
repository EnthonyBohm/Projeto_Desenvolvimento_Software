import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import ImagemUpload from '../components/ImagemUpload';
 
// Edição de artista: /artistas/:id/editar   (rota protegida com RotaOrganizador no App.jsx)
//   GET /artistas/{id}  -> preenche o formulário
//   PUT /artistas/{id}  -> { nome, sobrenome, tipo_arte, sub_genero, descricao }   (o e-mail não é editado)
 
const estiloInput = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' };
const estiloLabel = { display: 'block', marginBottom: '5px', fontWeight: 'bold' };
 
function EditarArtista() {
    const { id } = useParams();
    const navigate = useNavigate();
 
    const [nome, setNome] = useState('');
    const [sobrenome, setSobrenome] = useState('');
    const [email, setEmail] = useState('');
    const [tipoArte, setTipoArte] = useState('');
    const [subGenero, setSubGenero] = useState('');
    const [descricao, setDescricao] = useState('');
    const [imagemUrl, setImagemUrl] = useState(null);
 
    const [carregando, setCarregando] = useState(true);
    const [naoEncontrado, setNaoEncontrado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [mensagem, setMensagem] = useState('');
 
    useEffect(() => {
        api.get(`/artistas/${id}`)
            .then((res) => {
                const a = res.data;
                setNome(a.nome || '');
                setSobrenome(a.sobrenome || '');
                setEmail(a.email || '');   // só para exibir
                setTipoArte(a.tipo_arte || '');
                setSubGenero(a.sub_genero || '');
                setDescricao(a.descricao || '');
                setImagemUrl(a.imagem_url || null);
            })
            .catch((err) => {
                if (err.response?.status === 404) setNaoEncontrado(true);
                console.error('Erro ao carregar artista:', err);
            })
            .finally(() => setCarregando(false));
    }, [id]);
 
    const handleSubmit = async (e) => {
        e.preventDefault();
        setEnviando(true);
        setMensagem('');
 
        try {
            await api.put(`/artistas/${id}`, {
                nome: nome.trim(),
                sobrenome: sobrenome.trim() || null,
                tipo_arte: tipoArte.trim(),
                sub_genero: subGenero.trim() || null,
                descricao: descricao.trim() || null,
            });
            navigate(`/artistas/${id}`);
        } catch (error) {
            console.error('Erro ao editar artista:', error.response || error);
            const status = error.response?.status;
            if (status === 400) setMensagem('Dados inválidos. Verifique os campos.');
            else if (status === 403) setMensagem('Apenas organizadores podem editar artistas.');
            else setMensagem(error.response?.data?.erro || 'Não foi possível salvar as alterações.');
        } finally {
            setEnviando(false);
        }
    };
 
    if (carregando) return <p>A carregar artista...</p>;
 
    if (naoEncontrado) {
        return (
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
                <h2 style={{ marginTop: 0 }}>Artista não encontrado</h2>
                <Link to="/artistas-locais" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Artistas & Locais</Link>
            </div>
        );
    }
 
    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <Link to={`/artistas/${id}`} style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para o artista</Link>
            <h2>Editar Artista</h2>
 
            {mensagem && (
                <div style={{ padding: '10px', marginBottom: '15px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '6px' }}>
                    {mensagem}
                </div>
            )}
 
            <ImagemUpload tipo="artistas" id={id} imagemUrl={imagemUrl} onChange={setImagemUrl} />

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={estiloLabel}>Nome artístico:</label>
                        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={100} required style={estiloInput} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={estiloLabel}>Sobrenome (opcional):</label>
                        <input type="text" value={sobrenome} onChange={(e) => setSobrenome(e.target.value)} maxLength={100} style={estiloInput} />
                    </div>
                </div>
 
                <div>
                    <label style={estiloLabel}>E-mail (não pode ser alterado):</label>
                    <input type="email" value={email} readOnly disabled style={{ ...estiloInput, backgroundColor: '#eee', color: '#666' }} />
                </div>
 
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={estiloLabel}>Tipo de arte:</label>
                        <input type="text" value={tipoArte} onChange={(e) => setTipoArte(e.target.value)} maxLength={32} required style={estiloInput} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={estiloLabel}>Subgênero (opcional):</label>
                        <input type="text" value={subGenero} onChange={(e) => setSubGenero(e.target.value)} maxLength={64} style={estiloInput} />
                    </div>
                </div>
 
                <div>
                    <label style={estiloLabel}>Descrição:</label>
                    <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows="4" style={estiloInput} />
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
 
export default EditarArtista;
 
