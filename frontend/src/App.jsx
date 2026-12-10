import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Eventos from './pages/Eventos';
import './App.css';
import MapaCultural from './pages/MapaCultural';
import NovoRegistro from './pages/NovoRegistro';
import EventoDetalhe from './pages/EventoDetalhe';
import NovoArtista from './pages/NovoArtista';
import NovoLocal from './pages/NovoLocal';

function App() {
    return (
        <BrowserRouter>
            {/* Barra de Navegação */}
            <nav style={{ padding: '20px', backgroundColor: '#8F9C3B', display: 'flex', gap: '20px' }}>
                <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Mapa Cultural</Link>
                <Link to="/Eventos" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Eventos</Link>
                <Link to="/cadastro" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Novo Registro</Link>
                <Link to="/cadastro-artista"style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Cadastrar Artista</Link>
                <Link to="/cadastro-local" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Cadastrar Local</Link>
            </nav>

            {/* Gestor de Páginas */}
            <div style={{ padding: '20px' }}>
                <Routes>
                    <Route path="/" element={<MapaCultural />} />
                    <Route path="/Eventos" element={<Eventos />} />
                    <Route path="/eventos/:id" element={<EventoDetalhe />} />
                    <Route path="/cadastro" element={<NovoRegistro />} />
                    <Route path="/cadastro-artista" element={<NovoArtista />} />
                    <Route path="/cadastro-local" element={<NovoLocal />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;