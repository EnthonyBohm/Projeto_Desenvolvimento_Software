import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { salvarSessao } from '../services/auth';

function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro('');
        setEnviando(true);

        try {
            const response = await api.post('/auth/login', {
                email: email.trim(),
                senha,
            });

            salvarSessao(response.data);
            navigate('/');
        } catch (error) {
            console.error('Erro ao fazer login:', error.response || error);
            const status = error.response?.status;
            const data = error.response?.data;

            if (status === 401) {
                setErro('E-mail ou senha incorretos.');
            } else if (typeof data === 'string' && data.trim()) {
                setErro(data);
            } else if (data?.message) {
                setErro(data.message);
            } else if (status === 500) {
                setErro('Usuário não encontrado ou credenciais inválidas.');
            } else {
                setErro('Não foi possível conectar ao servidor.');
            }
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div
            style={{
                maxWidth: '420px',
                margin: '40px auto',
                padding: '24px',
                backgroundColor: '#fff',
                borderRadius: '12px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            }}
        >
            <h2 style={{ marginTop: 0, color: '#1F3318' }}>Entrar</h2>
            <p style={{ color: '#555', marginBottom: '20px' }}>
                Acesse sua conta para interagir com eventos, locais e artistas.
            </p>

            {erro && (
                <div
                    style={{
                        padding: '10px 12px',
                        marginBottom: '15px',
                        borderRadius: '6px',
                        backgroundColor: '#f8d7da',
                        color: '#721c24',
                    }}
                >
                    {erro}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>E-mail:</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Senha:</label>
                    <input
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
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
                    {enviando ? 'Entrando...' : 'Entrar'}
                </button>
            </form>

            <p style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
                Ainda não tem conta?{' '}
                <Link to="/cadastro-usuario" style={{ color: '#8F9C3B', fontWeight: 'bold' }}>
                    Criar conta
                </Link>
            </p>
        </div>
    );
}

export default Login;