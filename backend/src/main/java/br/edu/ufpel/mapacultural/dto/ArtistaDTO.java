package br.edu.ufpel.mapacultural.dto;

public record ArtistaDTO(
        Integer artista_id,
        String nome_artistico,
        String email,
        String tipo_arte,
        String sub_genero,
        String descricao
) {}
