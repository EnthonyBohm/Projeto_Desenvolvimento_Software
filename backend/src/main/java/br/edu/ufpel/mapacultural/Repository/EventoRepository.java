package br.edu.ufpel.mapacultural.Repository;

import br.edu.ufpel.mapacultural.Model.Evento;
import br.edu.ufpel.mapacultural.Model.Local;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EventoRepository extends JpaRepository<Evento, Integer> {

    boolean existsByNomeAndLocal(String nome,Local local);

    List<Evento> findByLocalLocalId(Integer localLocalId);

    Optional<Evento> findByLocalLocalIdAndEventoId(Integer localLocalId, Integer eventoId);

    @Query("select e from Artista a join a.eventosParticipados e where a.usuario_id = :artistaId order by e.data_evento")
    List<Evento> buscarPorArtista(@Param("artistaId") Integer artistaId);
}
