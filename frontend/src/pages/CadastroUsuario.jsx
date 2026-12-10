import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

function CadastroUsuario() {
    const [nome, setNome] = useState('');
    const [sobrenome, setSobrenome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [erro, setErro] = useState(false);
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensagem('');
        setErro(false);

        if (senha.length < 8) {
            setErro(true);
            setMensagem('A senha deve possuir no mínimo 8 caracteres.');
            return;
        }

        setEnviando(true);

        try {
            await api.post('/usuarios', {
                nome: nome.trim(),
                sobrenome: sobrenome.trim(),
                email: email.trim(),
                senha,
            });

            setErro(false);
            setMensagem('Conta criada com sucesso! Redirecionando para o login...');
            setNome('');
            setSobrenome('');
            setEmail('');
            setSenha('');

            setTimeout(() => navigate('/login'), 1200);
        } catch (error) {
            console.error('Erro ao cadastrar usuário:', error.response || error);
            setErro(true);
            const data = error.response?.data;
            if (typeof data === 'string') {
                setMensagem(data);
            } else if (data?.message) {
                setMensagem(data.message);
            } else if (data && typeof data === 'object') {
                const primeiraMsg = Object.values(data).find((v) => typeof v === 'string');
                setMensagem(primeiraMsg || 'Erro ao criar conta. Verifique os dados informados.');
            } else {
                setMensagem('Erro ao conectar com o servidor.');
            }
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div
            style={{
                maxWidth: '460px',
                margin: '30px auto',
                padding: '24px',
                backgroundColor: '#fff',
                borderRadius: '12px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            }}
        >
            <h2 style={{ marginTop: 0, color: '#1F3318' }}>Criar Conta</h2>
            <p style={{ color: '#555', marginBottom: '20px' }}>
                Cadastre-se para confirmar presença em eventos e interagir no Mapa Cultural.
            </p>

            {mensagem && (
                <div
                    style={{
                        padding: '10px 12px',
                        marginBottom: '15px',
                        borderRadius: '6px',
                        backgroundColor: erro ? '#f8d7da' : '#d4edda',
                        color: erro ? '#721c24' : '#155724',
                    }}
                >
                    {mensagem}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nome:</label>
                        <input
                            type="text"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            maxLength={100}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                    </div>

                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Sobrenome:</label>
                        <input
                            type="text"
                            value={sobrenome}
                            onChange={(e) => setSobrenome(e.target.value)}
                            maxLength={100}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                        />
                    </div>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>E-mail:</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={255}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Senha (mín. 8 caracteres):</label>
                    <input
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        minLength={8}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={enviando}
                    style={{
                        padding: '12px',
                        backgroundColor: '#8F9C3B',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        cursor: enviando ? 'not-allowed' : 'pointer',
                        fontSize: '16px',
                        marginTop: '6px',
                    }}
                >
                    {enviando ? 'Cadastrando...' : 'Cadastrar'}
                </button>
            </form>

            <p style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
                Já tem conta?{' '}
                <Link to="/login" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>
                    Entrar
                </Link>
            </p>
        </div>
    );
}

export default CadastroUsuario;