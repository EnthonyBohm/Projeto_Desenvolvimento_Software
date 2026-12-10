package br.edu.ufpel.mapacultural.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import br.edu.ufpel.mapacultural.Config.EmailJaCadastradoException;
import br.edu.ufpel.mapacultural.Model.Artista;
import br.edu.ufpel.mapacultural.Model.UsuarioRegistrado;
import br.edu.ufpel.mapacultural.Repository.ArtistaRepository;
import br.edu.ufpel.mapacultural.Repository.UsuarioRepository;
import br.edu.ufpel.mapacultural.dto.ArtistaCadastroDTO;
import br.edu.ufpel.mapacultural.dto.ArtistaDTO;

@Service
public class ArtistaService {

    private final ArtistaRepository artistaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public ArtistaService( ArtistaRepository artistaRepository, UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.artistaRepository = artistaRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public ArtistaDTO converterParaDTO(Artista artista) {
        UsuarioRegistrado usuario = artista.getUsuario();

        return new ArtistaDTO(
                artista.getUsuario_id(),
                usuario.getNome(),
                usuario.getEmail(),
                artista.getTipo_arte(),
                artista.getSub_genero(),
                artista.getDescricao()
        );
    }

    //========================= GET ========================
    @Transactional(readOnly = true)
    public List<ArtistaDTO> listarTodos() {
        return artistaRepository.findAll()
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<ArtistaDTO> buscarPorId(Integer id) {
        return artistaRepository.findById(id)
                .map(this::converterParaDTO);
    }

    //========================= POST ========================
    @Transactional
    public ArtistaDTO cadastrar(ArtistaCadastroDTO dto) {

        if (usuarioRepository.existsByEmail(dto.email())) {
            throw new EmailJaCadastradoException(
                    "Esse email já existe"
            );
        }

        UsuarioRegistrado usuario = new UsuarioRegistrado();

        usuario.setEmail(dto.email());
        usuario.setNome(dto.nome_artistico());

        String senhaAleatoria = UUID.randomUUID().toString();
        usuario.setSenhaHash(passwordEncoder.encode(senhaAleatoria));

        UsuarioRegistrado usuarioSalvo =
                usuarioRepository.save(usuario);

        Artista artista = new Artista();
        artista.setUsuario(usuarioSalvo);
        artista.setTipo_arte(dto.tipo_arte());
        artista.setSub_genero(dto.sub_genero());
        artista.setDescricao(dto.descricao());

        Artista artistaSalvo = artistaRepository.save(artista);

        return converterParaDTO(artistaSalvo);
    }

    //========================= PUT ========================
    @Transactional
    public ArtistaDTO atualizar(Integer id, ArtistaCadastroDTO dto) {

        Artista artista = artistaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artista não encontrado"));

        UsuarioRegistrado usuario = artista.getUsuario();

        if (!dto.email().equals(usuario.getEmail()) && usuarioRepository.existsByEmail(dto.email())) {
            throw new EmailJaCadastradoException(
                    "Esse email já existe"
            );
        }

        usuario.setEmail(dto.email());
        usuario.setNome(dto.nome_artistico());
        usuarioRepository.save(usuario);

        artista.setTipo_arte(dto.tipo_arte());
        artista.setSub_genero(dto.sub_genero());
        artista.setDescricao(dto.descricao());

        return converterParaDTO(artistaRepository.save(artista));
    }

    //========================= DELETE ========================
    @Transactional
    public void excluir (Integer id)
    {
        Artista artista = artistaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artista não encontrado"));
        artistaRepository.delete(artista);
    }
}