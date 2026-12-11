import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { obterSessao } from '../services/auth';

// Cadastro de evento a partir da página de um local: /locais/:id/novo-evento
// - O Local vem da URL (:id), não é mais escolhido num <select>.
// - O Organizador é o usuário logado: no back, o id do organizador é o
//   usuario_id dele, que é o mesmo sessao.userId que o login devolve.
// - Só quem tem ROLE_ORGANIZADOR vê o formulário.

function NovoRegisto() {
    const { id: localId } = useParams();
    const navigate = useNavigate();

    const [sessao, setSessao] = useState(() => obterSessao());
    const [local, setLocal] = useState(null);
    const [carregandoLocal, setCarregandoLocal] = useState(true);

    const [nome, setNome] = useState('');
    const [dataEvento, setDataEvento] = useState('');
    const [statusEvento, setStatusEvento] = useState('ativo');
    const [descricao, setDescricao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [enviando, setEnviando] = useState(false);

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

    // Busca o local escolhido para mostrar o nome e o endereço no formulário
    useEffect(() => {
        api.get(`/locais/${localId}`)
            .then((res) => setLocal(res.data))
            .catch((err) => console.error('Erro ao buscar local:', err))
            .finally(() => setCarregandoLocal(false));
    }, [localId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensagem('A registar...');
        setEnviando(true);

        try {
            const novoEvento = {
                nome,
                dataEvento,
                statusEvento,
                descricao,
                localId: parseInt(localId),          // implícito: local da URL
                organizadorId: sessao.userId,        // implícito: organizador logado
            };

            const resposta = await api.post('/eventos', novoEvento);
            setMensagem('Registro criado com sucesso!');

            // Volta para a página do evento recém-criado
            setTimeout(() => navigate(`/eventos/${resposta.data.id}`), 1000);
        } catch (error) {
            console.error('Erro ao criar registro:', error.response || error);
            const status = error.response?.status;
            const data = error.response?.data;

            if (status === 401) {
                setMensagem('A sua sessão expirou. Inicie sessão novamente.');
            } else if (status === 404) {
                // "Organizador não encontrado": o usuário tem a role mas não está na tabela organizador
                setMensagem(data?.erro || 'Local ou organizador não encontrado.');
            } else if (status === 409) {
                setMensagem(data?.erro || 'Já existe um evento com este nome neste local.');
            } else if (data && typeof data === 'object' && !data.erro) {
                // Erros de validação (@Valid), ex.: data no passado
                const primeiraMsg = Object.values(data).find((v) => typeof v === 'string');
                setMensagem(primeiraMsg || 'Erro ao criar registro. Verifique os dados preenchidos.');
            } else {
                setMensagem(data?.erro || 'Erro ao criar registro. Verifique os dados preenchidos.');
            }
        } finally {
            setEnviando(false);
        }
    };

    const caixa = { maxWidth: '600px', margin: '0 auto', padding: '20px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' };

    // Sem login ou sem a role de organizador: não mostra o formulário
    if (!sessao) {
        return (
            <div style={caixa}>
                <h2 style={{ marginTop: 0 }}>Acesso restrito</h2>
                <p>Inicie sessão como organizador para cadastrar eventos.</p>
                <Link to="/login" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>Entrar</Link>
            </div>
        );
    }

    if (!ehOrganizador) {
        return (
            <div style={caixa}>
                <h2 style={{ marginTop: 0 }}>Acesso restrito</h2>
                <p>Apenas organizadores podem cadastrar eventos.</p>
                <Link to={`/locais/${localId}`} style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para o local</Link>
            </div>
        );
    }

    if (carregandoLocal) {
        return <p>A carregar local...</p>;
    }

    if (!local) {
        return (
            <div style={caixa}>
                <h2 style={{ marginTop: 0 }}>Local não encontrado</h2>
                <Link to="/artistas-locais" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>← Voltar para Artistas & Locais</Link>
            </div>
        );
    }

    // Data mínima = hoje (o back recusa datas passadas com @FutureOrPresent)
    const hoje = new Date().toLocaleDateString('en-CA');

    return (
        <div style={caixa}>
            <Link to={`/locais/${localId}`} style={{ color: '#1F3318', fontWeight: 'bold', textDecoration: 'none' }}>← Voltar para o local</Link>

            <h2>Registar Novo Evento Cultural</h2>

            {/* Local e organizador são implícitos: só mostramos, sem campo para editar */}
            <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#f6f4ea', marginBottom: '15px' }}>
                <p style={{ margin: '0 0 4px 0' }}><strong>Local:</strong> {local.nome}</p>
                {local.endereco && <p style={{ margin: '0 0 4px 0', color: '#555' }}>{local.endereco}</p>}
                <p style={{ margin: 0 }}><strong>Organizador:</strong> você (#{sessao.userId})</p>
            </div>

            {mensagem && (
                <div style={{ padding: '10px', marginBottom: '15px', backgroundColor: mensagem.includes('sucesso') ? '#d4edda' : '#f8d7da', color: mensagem.includes('sucesso') ? '#155724' : '#721c24', borderRadius: '6px' }}>
                    {mensagem}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nome do Evento:</label>
                    <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        maxLength={100}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Data do Evento:</label>
                        <input
                            type="date"
                            value={dataEvento}
                            min={hoje}
                            onChange={(e) => setDataEvento(e.target.value)}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Status:</label>
                        <select
                            value={statusEvento}
                            onChange={(e) => setStatusEvento(e.target.value)}
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', backgroundColor: '#fff' }}
                        >
                            <option value="ativo">Ativo</option>
                            <option value="cancelado">Cancelado</option>
                            <option value="encerrado">Encerrado</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Descrição:</label>
                    <textarea
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        rows="3"
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc' }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={enviando}
                    style={{ padding: '12px', backgroundColor: '#8F9C3B', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: enviando ? 'not-allowed' : 'pointer', fontSize: '16px' }}
                >
                    {enviando ? 'A registar...' : 'Guardar Evento'}
                </button>
            </form>
        </div>
    );
}

export default NovoRegisto;
