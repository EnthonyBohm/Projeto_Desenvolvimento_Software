package br.edu.ufpel.mapacultural.Controller;


import br.edu.ufpel.mapacultural.Model.Organizador;
import br.edu.ufpel.mapacultural.Repository.OrganizadorRepository;
import br.edu.ufpel.mapacultural.Service.AuthorizationService;
import br.edu.ufpel.mapacultural.Service.OrganizadorService;
import br.edu.ufpel.mapacultural.dto.OrganizadorCadastroDTO;
import br.edu.ufpel.mapacultural.dto.OrganizadorDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/organizadores")
public class OrganizadorController {

    private final OrganizadorService service;
    private final AuthorizationService authz;

    public OrganizadorController(OrganizadorService service, AuthorizationService authz) {
        this.service = service;
        this.authz = authz;
    }


//===========================       GET       ========================
    @GetMapping
    public List<OrganizadorDTO> listarTodos() { return service.listarTodos();}

    @GetMapping("/{id}")
    public ResponseEntity<OrganizadorDTO> buscaPorId(@PathVariable("id") Integer id)
    {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

//==========================    POST     ========================
    @PostMapping
    @PreAuthorize("@authz.isSelf(authentication, #dto.usuario_id())")
    public ResponseEntity<OrganizadorDTO> cadastrar(@Valid @RequestBody OrganizadorCadastroDTO dto)
    {
        OrganizadorDTO organizador = service.cadastrar(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(organizador.usuario_id())
                .toUri();
        return ResponseEntity.created(location).body(organizador);
    }



//========================= DELETE ========================================
    @DeleteMapping("/{id}")
    @PreAuthorize("@authz.isSelf(authentication, #id)")
    public ResponseEntity<Void> excluir (@PathVariable("id") Integer id)
    {
        service.excluir(id);

        return ResponseEntity.noContent().build();
    }
}
