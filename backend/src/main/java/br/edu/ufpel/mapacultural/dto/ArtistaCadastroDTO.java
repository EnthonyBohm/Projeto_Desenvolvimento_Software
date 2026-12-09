package br.edu.ufpel.mapacultural.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ArtistaCadastroDTO(

        @NotBlank(message = "O nome artístico é obrigatório")
        @Size(max = 100)
        String nome_artistico,

        @NotBlank(message = "O email é obrigatório")
        @Email(message = "Email inválido")
        @Size(max = 255)
        String email,

        @NotBlank(message = "O tipo de arte deve ser informado")
        @Size(max = 32)
        String tipo_arte,

        @Size(max = 64)
        String sub_genero,

        String descricao
) {}
