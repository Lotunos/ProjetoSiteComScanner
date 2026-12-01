package Gerenciador.Service;

import Gerenciador.Auxiliar.Mapeamento;
import Gerenciador.Configuracao.Advice.ExceptionForbidden;
import Gerenciador.Configuracao.Advice.ExceptionNotFound;
import Gerenciador.DTO.ConvidadoInputDTO;
import Gerenciador.DTO.ConvidadoOutputDTO;
import Gerenciador.DTO.EventoOutputDTO;
import Gerenciador.Model.Convidado;
import Gerenciador.Model.Evento;
import Gerenciador.Repository.ConvidadoRepository;
import Gerenciador.Repository.EventoRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ConvidadoService {
    private final ConvidadoRepository repository;
    private final EventoRepository eventoRepository;
    public ConvidadoService(ConvidadoRepository repository, EventoRepository eventoRepository) {
        this.eventoRepository = eventoRepository;
        this.repository = repository;
    }
    //TODO: Tanto para atualizar quanto para criar, colocar a regra que 2 telefones iguais não devem existir no mesmo evento
    @Transactional
    public ConvidadoInputDTO criar(ConvidadoInputDTO dto) {
        Evento evento = eventoRepository.getReferenceById(dto.idEvento());
        Convidado convidado = repository.save(Mapeamento.convidadoModel(dto, evento));
        return Mapeamento.convidadoDTO(convidado,evento.getIdEvento());
    }

    @Transactional
    public Convidado atualizar(UUID id, ConvidadoInputDTO dto) {
        if(!repository.existsById(id)) {
            throw new ExceptionNotFound("Convidado não encontrado");
        }
        Evento evento = eventoRepository.getReferenceById(dto.idEvento());
        return repository.save(Mapeamento.convidadoModel(dto, evento));
    }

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
    @jakarta.transaction.Transactional
    public ConvidadoOutputDTO atualizarPeloScanner(ConvidadoInputDTO dto) {

        Convidado convidado = repository.findById(dto.idConvidado()).orElseThrow(()->
                new ExceptionNotFound("Convidado não encontrado"));
        if(convidado.getQuantidade()>=convidado.getMaximo()){
          throw  new ExceptionForbidden("Quantidade máxima");
        }
        convidado.setQuantidade((short) (convidado.getQuantidade()+1));
        repository.save(convidado);
        return Mapeamento.convidadoDTO(convidado);
    }

}
