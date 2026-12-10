package br.edu.ufpel.mapacultural.Controller;


import br.edu.ufpel.mapacultural.Model.Local;
import br.edu.ufpel.mapacultural.Service.EventoService;
import br.edu.ufpel.mapacultural.Service.GeocodingService;
import br.edu.ufpel.mapacultural.Service.LocalService;
import br.edu.ufpel.mapacultural.dto.EventoDTO;
import br.edu.ufpel.mapacultural.dto.LocalCadastroDTO;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientException;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/locais")
public class LocalController {

    private final LocalService service;
    private final EventoService eventoService;
    private final GeocodingService geocodingService;

    public LocalController(LocalService service, EventoService eventoService, GeocodingService geocodingService) {
        this.service = service;
        this.eventoService = eventoService;
        this.geocodingService = geocodingService;
    }

    //===========================       GET       ========================
    @GetMapping
    public List<Local> listarTodos() {
        return service.listarTodos();
    }

    @GetMapping("/geocodificar")
    public ResponseEntity<?> geocodificar(@RequestParam("endereco") String endereco)
    {
        if (endereco == null || endereco.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Informe um endereço"));
        }

        try {
            return geocodingService.buscarCoordenadas(endereco)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(Map.of("erro", "Endereço não encontrado")));
        } catch (RestClientException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("erro", "Serviço de mapas indisponível no momento"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Local> buscarPorId(@PathVariable("id") Integer id)
    {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    @GetMapping("/{id}/eventos")
    public List<EventoDTO> listarEventos(@PathVariable("id") Integer id) { return eventoService.listarPorLocal(id); }

    @GetMapping("/{id}/eventos/{eventoId}")
    public ResponseEntity<EventoDTO> buscarEvento (@PathVariable("id") Integer id, @PathVariable("eventoId") Integer eventoId)
    {
        return eventoService
                .buscarPorEvento(id, eventoId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    //===========================       POST       ========================
    @PostMapping
    public ResponseEntity<Local> cadastrar (@Valid @RequestBody LocalCadastroDTO dto)
    {
        Local local = service.cadastrar(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(local.getLocalId())
                .toUri();
        return ResponseEntity.created(location).body(local);
    }

    //===========================       PUT       ========================
    @PutMapping("/{id}")
    public ResponseEntity<Local> atualizar (@PathVariable("id") Integer id, @Valid @RequestBody LocalCadastroDTO dto)
    {
        return ResponseEntity.ok(service.atualizar(id, dto));
    }

    //========================= DELETE ========================================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir (@PathVariable("id") Integer id)
    {
        service.excluir(id);

        return ResponseEntity.noContent().build();
    }

}