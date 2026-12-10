package br.edu.ufpel.mapacultural.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public record LoginRespostaDTO(
        String token,

        @JsonProperty("token_type")
        String tokenType,

        @JsonProperty("expires_in")
        long expiresIn,

        @JsonProperty("user_id")
        int user_id,

        Set<String> roles
) {
}
