package br.edu.ufpel.mapacultural.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ArtistaAtualizacaoDTO(
        @NotBlank(message = "O nome é obrigatório")
        @Size(max = 100)
        String nome,

        @Size(max = 100)
        String sobrenome,

        @NotBlank(message = "O Tipo de arte deve ser informado")
        @Size(max = 32, message = "Limite de 32 Caracteres")
        String tipo_arte,

        @Size(max = 64, message = "Limite de 64 Caracteres")
        String sub_genero,

        String descricao
) {
}
