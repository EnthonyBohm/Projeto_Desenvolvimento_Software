package br.edu.ufpel.mapacultural.Controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import br.edu.ufpel.mapacultural.Service.EventoService;
import br.edu.ufpel.mapacultural.dto.EventoCadastroDTO;
import br.edu.ufpel.mapacultural.dto.EventoDTO;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/eventos")
public class EventoController {

    private final EventoService service;

    public EventoController(EventoService service) {
        this.service = service;
    }

    // GET
    @GetMapping
    public List<EventoDTO> listarTodos() {
        return service.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventoDTO> buscarPorId(
            @PathVariable("id") Integer id) {

        return service.buscaPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST
    @PostMapping
    public ResponseEntity<EventoDTO> cadastrar(
            @Valid @RequestBody EventoCadastroDTO dto) {

        EventoDTO evento = service.cadastrar(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(evento.id())
                .toUri();

        return ResponseEntity.created(location).body(evento);
    }

    // PUT
    @PutMapping("/{id}")
    public ResponseEntity<EventoDTO> atualizar(
            @PathVariable("id") Integer id,
            @Valid @RequestBody EventoCadastroDTO dto) {

        return ResponseEntity.ok(service.atualizar(id, dto));
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable("id") Integer id) {

        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}