package br.edu.ufpel.mapacultural.Controller;


import br.edu.ufpel.mapacultural.Service.ArtistaService;
import br.edu.ufpel.mapacultural.Service.EventoService;
import br.edu.ufpel.mapacultural.dto.ArtistaAtualizacaoDTO;
import br.edu.ufpel.mapacultural.dto.ArtistaCadastroDTO;
import br.edu.ufpel.mapacultural.dto.ArtistaDTO;
import br.edu.ufpel.mapacultural.dto.EventoDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/artistas")
public class ArtistaController {

    private final ArtistaService service;
    private final EventoService eventoService;

    public ArtistaController(ArtistaService service, EventoService eventoService) {
        this.service = service;
        this.eventoService = eventoService;
    }


    //=======================    GET     ========================
    @GetMapping
    public List<ArtistaDTO> listarTodos() { return service.listarTodos(); }

    @GetMapping("/{id}")
    public ResponseEntity<ArtistaDTO> buscarPorId(@PathVariable("id") Integer id)
    {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/eventos")
    public ResponseEntity<List<EventoDTO>> listarEventos(@PathVariable("id") Integer id)
    {
        if (service.buscarPorId(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(eventoService.listarPorArtista(id));
    }

    //========================   POST   ========================
    @PostMapping
    public ResponseEntity<ArtistaDTO> cadastrar (@Valid @RequestBody ArtistaCadastroDTO dto)
    {
        ArtistaDTO artista = service.cadastrar(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(artista.usuario_id())
                .toUri();
        return ResponseEntity.created(location).body(artista);
    }

    //========================   PUT   ========================
    @PutMapping("/{id}")
    public ResponseEntity<ArtistaDTO> atualizar(@PathVariable("id") Integer id, @Valid @RequestBody ArtistaAtualizacaoDTO dto)
    {
        return ResponseEntity.ok(service.atualizar(id, dto));
    }


    //========================   DELETE   ========================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable("id") Integer id)
    {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}