package Gerenciador.Repository;

import Gerenciador.Model.Convidado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ConvidadoRepository extends JpaRepository<Convidado, UUID>{
    Convidado findByTelefone(Long telefone);
    void deleteByTelefone(Long telefone);
    @Query(""" 
            Select c From Convidado c
                   where c.evento.idEvento = :idEvento
                   and (:nome is null or locate(cast(:nome as String), lower(c.nome))>0)
                   and (:telefone is null or c.telefone = :telefone)
       """)
    List<Convidado> buscarConvidadosPorFiltro(
            @Param("idEvento") Integer idEvento,
            @Param("nome") String nome,
            @Param("telefone") Long telefone
    );
}
