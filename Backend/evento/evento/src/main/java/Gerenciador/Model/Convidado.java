package Gerenciador.Model;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@Table
public class Convidado {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @EqualsAndHashCode.Include
    private UUID idConvidado;
    @Column(length = 100)
    private String nome;
    @Column(length = 11)
    private Long telefone;
    @Column(length = 3)
    private Short mesa;
    @Column(length = 2)
    private Short quantidade;
    @Column(length = 2)
    private Short maximo = 0;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_evento", nullable = false)
    private Evento evento;
}
