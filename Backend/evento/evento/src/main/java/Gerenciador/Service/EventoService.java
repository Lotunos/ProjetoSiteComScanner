package Gerenciador.Service;

import Gerenciador.Auxiliar.Mapeamento;
import Gerenciador.Configuracao.Advice.ExceptionNotFound;
import Gerenciador.DTO.EventoInputDTO;
import Gerenciador.Model.Evento;
import Gerenciador.Model.Usuario;
import Gerenciador.Repository.EventoRepository;
import jakarta.transaction.Transactional;
import org.hibernate.ObjectNotFoundException;
import org.springframework.stereotype.Service;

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
    public List<Evento> listarEventos() {
        return Repository.findAll();
    }
}
