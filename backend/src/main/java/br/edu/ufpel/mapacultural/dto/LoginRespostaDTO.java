package br.edu.ufpel.mapacultural.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public record LoginRespostaDTO(
        int user_id,
        Set<String> roles
) {
}
