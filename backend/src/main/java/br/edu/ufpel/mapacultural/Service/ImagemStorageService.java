package br.edu.ufpel.mapacultural.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

@Service
public class ImagemStorageService {
    private static final long MAX_BYTES = 5 * 1024 * 1024;
    private static final Set<String> EXTENSOES = Set.of("jpg", "jpeg", "png", "webp");
    private final Path raiz;

    public ImagemStorageService(@Value("${app.upload.dir:uploads}") String diretorio) {
        this.raiz = Paths.get(diretorio).toAbsolutePath().normalize();
    }

    public String salvar(MultipartFile arquivo, String categoria) {
        if (arquivo == null || arquivo.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione uma imagem.");
        if (arquivo.getSize() > MAX_BYTES) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A imagem deve ter no máximo 5 MB.");
        String tipo = arquivo.getContentType();
        if (tipo == null || !Set.of("image/jpeg", "image/png").contains(tipo)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Formato inválido. Use JPG, PNG ou WEBP.");
        try {
            BufferedImage imagem = ImageIO.read(arquivo.getInputStream());
            if (imagem == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Arquivo de imagem inválido.");
            String extensao = tipo.equals("image/jpeg") ? "jpg" : "png";
            Path pasta = raiz.resolve(categoria).normalize();
            if (!pasta.startsWith(raiz)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoria inválida.");
            Files.createDirectories(pasta);
            String nome = UUID.randomUUID() + "." + extensao;
            Files.copy(arquivo.getInputStream(), pasta.resolve(nome), StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/" + categoria + "/" + nome;
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível armazenar a imagem.");
        }
    }

    public void excluir(String url) {
        if (url == null || !url.startsWith("/uploads/")) return;
        Path arquivo = raiz.resolve(url.substring("/uploads/".length())).normalize();
        if (!arquivo.startsWith(raiz)) return;
        try { Files.deleteIfExists(arquivo); } catch (IOException e) { throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível excluir a imagem anterior."); }
    }
}
