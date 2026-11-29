package Gerenciador.Service;

import Gerenciador.Auxiliar.Mapeamento;
import Gerenciador.Configuracao.Advice.ExceptionNotFound;
import Gerenciador.DTO.ConvidadoInputDTO;
import Gerenciador.DTO.ConvidadoOutputDTO;
import Gerenciador.Model.Convidado;
import Gerenciador.Model.Evento;
import Gerenciador.Repository.ConvidadoRepository;
import Gerenciador.Repository.EventoRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class ConvidadoService {
    private final ConvidadoRepository repository;
    private final EventoRepository eventoRepository;
    public ConvidadoService(ConvidadoRepository repository, EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
        this.repository = repository;
    }
    @Transactional
    public void criar(ConvidadoInputDTO dto) {
        Evento evento = eventoRepository.getReferenceById(dto.idEvento());
        repository.save(Mapeamento.convidadoModel(dto, evento));
    }
    /*
    @Transactional
    public Convidado atualizar(ConvidadoInputDTO dto) {
        if(repository.findByTelefone(dto.telefone())==null){
            throw new ExceptionNotFound("Convidado não encontrado");
        }
        return repository.save(Mapeamento.convidadoModel(dto));
    }
     */
    @Transactional
    public void deletar(Long telefone) {
        if(repository.findByTelefone(telefone)==null){
            throw new ExceptionNotFound("Convidado não encontrado");
        }
        repository.deleteByTelefone(telefone);
    }
    @Transactional(readOnly = true)
    public List<ConvidadoOutputDTO> buscarConvidado(Integer idEvento, String nome, Long telefone) {
        return repository.buscarConvidadosPorFiltro(idEvento,nome.toLowerCase(Locale.ROOT),telefone)
                .stream()
                .map(Mapeamento::convidadoDTO)
                .toList();
    }

}
