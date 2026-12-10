import { useState } from 'react';
import { api } from '../services/api';

function NovoArtista() {
    const [nomeArtistico, setNomeArtistico] = useState('');
    const [email, setEmail] = useState('');
    const [tipoArte, setTipoArte] = useState('');
    const [subGenero, setSubGenero] = useState('');
    const [descricao, setDescricao] = useState('');

    const [mensagem, setMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensagem('Cadastrando artista...');
        setCarregando(true);
        
        var idUsuario = -1;

        try {
            const novoUsuario = {
                nome: nomeArtistico,
                email: email,
                senha: "00000000"
            };

            const respostaUsuario = await api.post('/usuarios', novoUsuario);            
            idUsuario = respostaUsuario.data?.usuario_id;

            const novoArtista = {
                usuario_id: idUsuario,
                tipo_arte: tipoArte,
                sub_genero: subGenero || null,
                descricao: descricao || null
            };

            await api.post('/artistas', novoArtista);

            setMensagem('Artista cadastrado com sucesso!');

            setNomeArtistico('');
            setEmail('');
            setTipoArte('');
            setSubGenero('');
            setDescricao('');

        } catch (error) {
            console.error('Erro ao cadastrar artista:', error);
            
            if (idUsuario!= -1){
                await api.delete('/usuarios/'+idUsuario);
            }

            if (error.response?.status === 409) {
                setMensagem('Este e-mail já está cadastrado.');
            } else if (error.response?.status === 400) {
                setMensagem('Dados inválidos. Verifique os campos e tente novamente.');
            } else {
                setMensagem('Erro ao cadastrar artista. Tente novamente.');
            }
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div style={{
            maxWidth: '600px',
            margin: '0 auto',
            padding: '20px',
            backgroundColor: '#fff',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
            <h2>Cadastrar Novo Artista</h2>

            <p>
                Informe os dados do artista e suas informações artísticas.
            </p>

            {mensagem && (
                <div style={{
                    padding: '10px',
                    marginBottom: '15px',
                    backgroundColor: mensagem.includes('sucesso')
                        ? '#d4edda' : '#f8d7da',
                    color: mensagem.includes('sucesso')
                        ? '#155724' : '#721c24',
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
                        Nome artístico:
                    </label>

                    <input
                        type="text"
                        value={nomeArtistico}
                        onChange={(e) => setNomeArtistico(e.target.value)}
                        maxLength={100}
                        required
                        placeholder="Ex.: Banda Horizonte"
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc'
                        }}
                    />
                </div>


                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        E-mail:
                    </label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={255}
                        required
                        placeholder="artista@email.com"
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc'
                        }}
                    />
                </div>


                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        Tipo de arte:
                    </label>

                    <input
                        type="text"
                        value={tipoArte}
                        onChange={(e) => setTipoArte(e.target.value)}
                        maxLength={32}
                        required
                        placeholder="Ex.: Música, Dança, Teatro..."
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc'
                        }}
                    />
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        Subgênero (opcional):
                    </label>

                    <input
                        type="text"
                        value={subGenero}
                        onChange={(e) => setSubGenero(e.target.value)}
                        maxLength={64}
                        placeholder="Ex.: Rock, Samba, Hip Hop..."
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc'
                        }}
                    />
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        marginBottom: '5px',
                        fontWeight: 'bold'
                    }}>
                        Descrição:
                    </label>

                    <textarea
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        rows="4"
                        placeholder="Conte um pouco sobre o artista..."
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc'
                        }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={carregando}
                    style={{
                        padding: '12px',
                        backgroundColor: '#8F9C3B',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        cursor: carregando ? 'not-allowed' : 'pointer',
                        fontSize: '16px'
                    }}
                >
                    {carregando ? 'Cadastrando...' : 'Cadastrar Artista'}
                </button>
            </form>
        </div>
    );
}

export default NovoArtista;
