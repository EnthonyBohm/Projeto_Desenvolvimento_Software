package br.edu.ufpel.mapacultural.Model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@Table(name = "evento")
public class Evento {

    @Id
    @Column ( name = "evento_id")
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer eventoId;

    private String              nome;
    private LocalDate           data_evento;
    private String              status_evento;
    private String              descricao;

    @Column(name = "imagem_url")
    private String imagemUrl;

    @ManyToOne
    @JoinColumn(name = "local_id")
    private Local local;

    @ManyToOne
    @JoinColumn(name = "organizador_id")
    private Organizador organizador;

    @ManyToMany(mappedBy = "eventosParticipados")
    private Set<Artista> artistas = new HashSet<>();

}