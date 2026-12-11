import { useState } from 'react';
import { api } from '../services/api';

const base = 'http://localhost:8080';

export default function ImagemUpload({ tipo, id, imagemUrl, onChange }) {
    const [arquivo, setArquivo] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');

    const enviar = async () => {
        if (!arquivo) return;
        const dados = new FormData(); dados.append('imagem', arquivo);
        setEnviando(true); setErro('');
        try {
            const resposta = await api.post(`/${tipo}/${id}/imagem`, dados);
            onChange(resposta.data.imagem_url); setArquivo(null);
        } catch (e) { setErro(e.response?.data?.erro || 'Não foi possível enviar a imagem.'); }
        finally { setEnviando(false); }
    };

    const remover = async () => {
        if (!window.confirm('Remover esta imagem?')) return;
        setEnviando(true); setErro('');
        try { await api.delete(`/${tipo}/${id}/imagem`); onChange(null); }
        catch (e) { setErro(e.response?.data?.erro || 'Não foi possível remover a imagem.'); }
        finally { setEnviando(false); }
    };

    return <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <strong>Imagem {tipo === 'artistas' ? 'do artista' : 'do evento'}</strong>
        {imagemUrl && <img src={`${base}${imagemUrl}`} alt="Imagem atual" style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 8 }} />}
        <input type="file" accept="image/png,image/jpeg" onChange={e => setArquivo(e.target.files?.[0] || null)} />
        <small style={{ color: '#666' }}>JPG ou PNG; máximo de 5 MB.</small>
        {arquivo && <button type="button" disabled={enviando} onClick={enviar} style={{ padding: 10, background: '#8F9C3B', color: 'white', border: 0, borderRadius: 6, cursor: 'pointer' }}>{enviando ? 'Enviando...' : 'Enviar imagem'}</button>}
        {imagemUrl && <button type="button" disabled={enviando} onClick={remover} style={{ padding: 10, background: '#d9534f', color: 'white', border: 0, borderRadius: 6, cursor: 'pointer' }}>Remover imagem</button>}
        {erro && <small style={{ color: '#b00020' }}>{erro}</small>}
    </section>;
}
