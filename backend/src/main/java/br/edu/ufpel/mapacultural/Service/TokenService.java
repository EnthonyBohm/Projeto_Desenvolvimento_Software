package br.edu.ufpel.mapacultural.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;

@Service
public class TokenService {

    private final JwtEncoder encoder;
    private final long expiracaoMin;

    public TokenService(JwtEncoder encoder, @Value("${app.jwt.expiracao-minutos}") long expiracaoMin) {
        this.encoder = encoder;
        this.expiracaoMin = expiracaoMin;
    }

    public String gerar (Integer userId, Set<String> roles)
    {
        Instant agora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("mapa-cultural-api")
                .issuedAt(agora)
                .expiresAt(agora.plus(expiracaoMin, ChronoUnit.MINUTES))
                .subject(String.valueOf(userId))
                .claim("roles", roles)
                .build();
        JwsHeader header  = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public long getExpiracaoSegundos() { return expiracaoMin * 60; }
}
