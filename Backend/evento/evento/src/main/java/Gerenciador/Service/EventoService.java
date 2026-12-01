package Gerenciador.Service;

import Gerenciador.Auxiliar.Mapeamento;
import Gerenciador.Configuracao.Advice.ExceptionNotFound;
import Gerenciador.DTO.ConvidadoInputDTO;
import Gerenciador.DTO.ConvidadoOutputDTO;
import Gerenciador.DTO.EventoInputDTO;
import Gerenciador.DTO.EventoOutputDTO;
import Gerenciador.Model.Evento;
import Gerenciador.Model.Usuario;
import Gerenciador.Repository.EventoRepository;
import jakarta.transaction.Transactional;
import org.hibernate.ObjectNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class EventoService {
    private final EventoRepository Repository;
    public EventoService(EventoRepository Repository) {
        this.Repository = Repository;
    }
    @Transactional
    public Evento criar(EventoInputDTO dto) {
        if (dto.data().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("A data do evento não pode estar no passado.");
        }
        return Repository.save(Mapeamento.eventoModel(dto));
    }
    @Transactional
    public void deletar(Integer id) {
        Repository.deleteById(id);
    }
    @Transactional
    public Evento atualizar(Integer id,EventoInputDTO dto) {
        if(Repository.findById(id).isEmpty()){
            throw new ExceptionNotFound("Evento não encontrado");
        }
        if (dto.data().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("A data do evento não pode estar no passado.");
        }
        Evento evento =  Mapeamento.eventoModel(dto);
        evento.setIdEvento(id);
        return Repository.save(evento);
    }
    @Transactional
    public Evento buscarEvento(Integer id) {
        try{
            return Repository.getReferenceById(id);
        }catch(Exception e){
            throw new ExceptionNotFound("Evento não encontrado :"+e.getMessage());
        }
    }
    @Transactional
    public List<EventoOutputDTO> listarEventos() {

        return Repository.findAll()
                .stream()
                .map(Mapeamento::eventoDTO)
                .toList();
    }

}
