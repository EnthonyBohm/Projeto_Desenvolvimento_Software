package br.edu.ufpel.mapacultural.Controller;

import br.edu.ufpel.mapacultural.Model.Artista;
import br.edu.ufpel.mapacultural.Model.Evento;
import br.edu.ufpel.mapacultural.Repository.ArtistaRepository;
import br.edu.ufpel.mapacultural.Repository.EventoRepository;
import br.edu.ufpel.mapacultural.Service.ImagemStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.Map;

@RestController
public class ImagemController {
    private final ArtistaRepository artistas;
    private final EventoRepository eventos;
    private final ImagemStorageService storage;

    public ImagemController(ArtistaRepository artistas, EventoRepository eventos, ImagemStorageService storage) {
        this.artistas = artistas; this.eventos = eventos; this.storage = storage;
    }

    @PostMapping("/artistas/{id}/imagem")
    public ResponseEntity<Map<String, String>> imagemArtista(@PathVariable Integer id, @RequestParam("imagem") MultipartFile imagem) {
        Artista artista = artistas.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artista não encontrado"));
        String nova = storage.salvar(imagem, "artistas");
        String anterior = artista.getImagemUrl(); artista.setImagemUrl(nova); artistas.save(artista); storage.excluir(anterior);
        return ResponseEntity.ok(Map.of("imagem_url", nova));
    }

    @DeleteMapping("/artistas/{id}/imagem")
    public ResponseEntity<Void> excluirImagemArtista(@PathVariable Integer id) {
        Artista artista = artistas.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artista não encontrado"));
        storage.excluir(artista.getImagemUrl()); artista.setImagemUrl(null); artistas.save(artista); return ResponseEntity.noContent().build();
    }

    @PostMapping("/eventos/{id}/imagem")
    public ResponseEntity<Map<String, String>> imagemEvento(@PathVariable Integer id, @RequestParam("imagem") MultipartFile imagem) {
        Evento evento = eventos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evento não encontrado"));
        String nova = storage.salvar(imagem, "eventos");
        String anterior = evento.getImagemUrl(); evento.setImagemUrl(nova); eventos.save(evento); storage.excluir(anterior);
        return ResponseEntity.ok(Map.of("imagem_url", nova));
    }

    @DeleteMapping("/eventos/{id}/imagem")
    public ResponseEntity<Void> excluirImagemEvento(@PathVariable Integer id) {
        Evento evento = eventos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evento não encontrado"));
        storage.excluir(evento.getImagemUrl()); evento.setImagemUrl(null); eventos.save(evento); return ResponseEntity.noContent().build();
    }
}
