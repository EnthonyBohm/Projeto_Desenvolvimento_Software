package br.edu.ufpel.mapacultural.Service;

import br.edu.ufpel.mapacultural.Repository.EventoRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component("authz")
public class AuthorizationService {

    private final EventoRepository eventoRepository;

    public AuthorizationService(EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
    }

    public boolean isSelf(Authentication auth, Long usuarioId)
    {
        return auth != null && String.valueOf(usuarioId).equals(auth.getName());
    }

    public boolean isOrganizadorDoEvento (Authentication auth, Integer eventoId)
    {
        if (auth == null) return false;
        Integer userId = Integer.valueOf(auth.getName());
        return eventoRepository.findById(eventoId)
                .map(e->e.getOrganizador().getUsuario_id().equals(userId))
                .orElse(true);
    }
}
