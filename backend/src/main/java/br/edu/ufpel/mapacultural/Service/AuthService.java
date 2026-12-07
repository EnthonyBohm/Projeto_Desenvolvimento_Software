package br.edu.ufpel.mapacultural.Service;

import br.edu.ufpel.mapacultural.Model.Artista;
import br.edu.ufpel.mapacultural.Model.UsuarioRegistrado;
import br.edu.ufpel.mapacultural.Repository.ArtistaRepository;
import br.edu.ufpel.mapacultural.Repository.OrganizadorRepository;
import br.edu.ufpel.mapacultural.Repository.UsuarioRepository;
import br.edu.ufpel.mapacultural.dto.LoginRespostaDTO;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
public class AuthService {

    private final UsuarioRepository     usuarioRepository;
    private final ArtistaRepository     artistaRepository;
    private final OrganizadorRepository organizadorRepository;
    private final PasswordEncoder       passwordEncoder;


    public AuthService(UsuarioRepository usuarioRepository, ArtistaRepository artistaRepository, OrganizadorRepository organizadorRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.artistaRepository = artistaRepository;
        this.organizadorRepository = organizadorRepository;
        this.passwordEncoder = passwordEncoder;
    }


    public LoginRespostaDTO autenticar (String email, String senha)
    {
        UsuarioRegistrado usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (!passwordEncoder.matches(senha, usuario.getSenhaHash()))
            throw new RuntimeException("Senhas incorreta");

        int user_id = usuario.getUsuarioId();
        Set<String> roles = new HashSet<>();
        roles.add("ROLE_USUARIO");

        if (artistaRepository.findById(user_id).isPresent()) roles.add("ROLE_ARTISTA");
        if (organizadorRepository.findById(user_id).isPresent()) roles.add("ROLE_ORGANIZADOR");

        LoginRespostaDTO resposta = new LoginRespostaDTO (user_id, roles);


        return resposta;
    }
}
