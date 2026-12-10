
import { useState } from 'react';
import { api } from '../services/api';

function NovoLocal() {
    const [nome, setNome] = useState('');
    const [endereco, setEndereco] = useState('');
    const [capacidade, setCapacidade] = useState('');

    const [mensagem, setMensagem] = useState('');
    const [tipoMensagem, setTipoMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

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

        } catch (error) {
            console.error('Erro ao cadastrar local:', error);

            if (error.response?.status === 400) {
                setMensagem('Dados inválidos. Verifique os campos e tente novamente.');
            } else if (error.response?.status === 409) {
                setMensagem('Este local já está cadastrado.');
            } else {
                setMensagem('Erro ao cadastrar local. Tente novamente.');
            }

            setTipoMensagem('erro');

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

                    <input
                        type="text"
                        value={endereco}
                        onChange={(e) => setEndereco(e.target.value)}
                        maxLength={255}
                        required
                        placeholder="Rua, número, bairro, cidade"
                        style={{
                            width: '100%',
                            padding: '10px',
                            borderRadius: '6px',
                            border: '1px solid #ccc',
                            boxSizing: 'border-box'
                        }}
                    />

                    <small style={{ color: '#666' }}>
                        Informe um endereço completo para facilitar a localização no mapa.
                    </small>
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
                    {carregando ? 'Cadastrando...' : 'Cadastrar Local'}
                </button>
            </form>
        </div>
    );
}

export default NovoLocal;
