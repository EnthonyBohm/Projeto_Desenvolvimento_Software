package br.edu.ufpel.mapacultural.Controller;

import br.edu.ufpel.mapacultural.Service.AuthService;
import br.edu.ufpel.mapacultural.Service.UsuarioService;
import br.edu.ufpel.mapacultural.dto.LoginDTO;
import br.edu.ufpel.mapacultural.dto.LoginRespostaDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;


    public AuthController(UsuarioService userService, AuthService authService) {
        this.authService = authService;
    }

//====================== POST ==============================
    @PostMapping("/login")
    public ResponseEntity<LoginRespostaDTO> login(@Valid @RequestBody LoginDTO dto)
    {
        return ResponseEntity.ok(authService.autenticar(dto));
    }
}
