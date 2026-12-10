
package br.edu.ufpel.mapacultural.Service;

import java.util.Optional;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Service
public class GeocodingService {

    private final RestClient restClient;

    public GeocodingService() {
        this.restClient = RestClient.builder()
                .baseUrl("https://nominatim.openstreetmap.org")
                .defaultHeader("User-Agent", "MapaCultural/1.0")
                .build();
    }

    public Optional<Coordinates> buscarCoordenadas(String endereco) {

        String enderecoParaPesquisa = endereco.trim() + ", RS, Brasil";

        GeocodingResult[] resultados = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search")
                        .queryParam("q", enderecoParaPesquisa)
                        .queryParam("format", "jsonv2")
                        .queryParam("limit", 1)
                        .queryParam("countrycodes", "br")
                        .build())
                .retrieve()
                .body(GeocodingResult[].class);

        if (resultados == null || resultados.length == 0) {
            return Optional.empty();
        }

        Double latitude = Double.parseDouble(resultados[0].lat());
        Double longitude = Double.parseDouble(resultados[0].lon());

        return Optional.of(new Coordinates(latitude, longitude, resultados[0].displayName()));
    }

    public record Coordinates(Double latitude, Double longitude, String endereçoEncontrado) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record GeocodingResult(
            String lat,
            String lon,
            @JsonProperty("display_name") String displayName) {}
}
