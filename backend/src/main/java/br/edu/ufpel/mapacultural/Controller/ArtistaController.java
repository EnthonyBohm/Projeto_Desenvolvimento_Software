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

import br.edu.ufpel.mapacultural.Service.ArtistaService;
import br.edu.ufpel.mapacultural.dto.ArtistaCadastroDTO;
import br.edu.ufpel.mapacultural.dto.ArtistaDTO;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/artistas")
public class ArtistaController {

    private final ArtistaService service;

    public ArtistaController(ArtistaService service) {
        this.service = service;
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

    //========================   POST   ========================
    @PostMapping
    public ResponseEntity<ArtistaDTO> cadastrar (@Valid @RequestBody ArtistaCadastroDTO dto)
    {
        ArtistaDTO artista = service.cadastrar(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(artista.artista_id())                .toUri();
        return ResponseEntity.created(location).body(artista);
    }

    //========================   PUT   ========================
    @PutMapping("/{id}")
    public ResponseEntity<ArtistaDTO> atualizar(@PathVariable("id") Integer id, @Valid @RequestBody ArtistaCadastroDTO dto)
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