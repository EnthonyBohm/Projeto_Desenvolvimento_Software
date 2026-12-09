package br.edu.ufpel.mapacultural.Service;

import br.edu.ufpel.mapacultural.Config.CredenciaisInvalidasException;
import br.edu.ufpel.mapacultural.Model.Artista;
import br.edu.ufpel.mapacultural.Model.UsuarioRegistrado;
import br.edu.ufpel.mapacultural.Repository.ArtistaRepository;
import br.edu.ufpel.mapacultural.Repository.OrganizadorRepository;
import br.edu.ufpel.mapacultural.Repository.UsuarioRepository;
import br.edu.ufpel.mapacultural.dto.LoginDTO;
import br.edu.ufpel.mapacultural.dto.LoginRespostaDTO;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.Set;

@Service
public class AuthService {

    private final UsuarioRepository     usuarioRepository;
    private final ArtistaRepository     artistaRepository;
    private final OrganizadorRepository organizadorRepository;
    private final PasswordEncoder       passwordEncoder;
    private final TokenService tokenService;


    public AuthService(UsuarioRepository usuarioRepository, ArtistaRepository artistaRepository, OrganizadorRepository organizadorRepository, PasswordEncoder passwordEncoder, TokenService tokenService) {
        this.usuarioRepository = usuarioRepository;
        this.artistaRepository = artistaRepository;
        this.organizadorRepository = organizadorRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }


    public LoginRespostaDTO autenticar (LoginDTO dto)
    {
        UsuarioRegistrado usuario = usuarioRepository.findByEmail(dto.email())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (!passwordEncoder.matches(dto.senha(), usuario.getSenhaHash()))
            throw new CredenciaisInvalidasException();

        int user_id = usuario.getUsuarioId();
        Set<String> roles = new LinkedHashSet<>();
        roles.add("ROLE_USUARIO");

        if (artistaRepository.findById(user_id).isPresent()) roles.add("ROLE_ARTISTA");
        if (organizadorRepository.findById(user_id).isPresent()) roles.add("ROLE_ORGANIZADOR");

        String token = tokenService.gerar(user_id, roles);
        return new LoginRespostaDTO (token, "Bearer", tokenService.getExpiracaoSegundos(), user_id, roles);



    }
}
