package Gerenciador.Auxiliar;

import Gerenciador.DTO.ConvidadoInputDTO;
import Gerenciador.DTO.ConvidadoOutputDTO;
import Gerenciador.DTO.EventoInputDTO;
import Gerenciador.DTO.EventoOutputDTO;
import Gerenciador.Model.Convidado;
import Gerenciador.Model.Evento;

public class Mapeamento {
    public static Convidado convidadoModel(ConvidadoInputDTO dto, Evento evento) {
        Convidado convidado = new Convidado();
        if(dto.idConvidado() != null){
            convidado.setIdConvidado(dto.idConvidado());
        }
        convidado.setNome(dto.nome());
        convidado.setTelefone(dto.telefone());
        convidado.setMesa(dto.mesa());
        convidado.setQuantidade(dto.quantidade());
        convidado.setEvento(evento);
        return convidado;
    }
    public static ConvidadoOutputDTO convidadoDTO(Convidado model) {
        return new ConvidadoOutputDTO(model.getNome(),model.getTelefone(),
                                model.getQuantidade(),model.getMesa(),model.getEvento().getNome());

    }
    public static ConvidadoInputDTO convidadoDTO(Convidado convidado, Integer idEvento) {
        return new ConvidadoInputDTO(convidado.getIdConvidado(), convidado.getNome(),convidado.getTelefone(),convidado.getQuantidade(),convidado.getMesa(),idEvento);
    }
    public static Evento eventoModel(EventoInputDTO dto) {
        Evento evento = new Evento();
        evento.setNome(dto.nome());
        evento.setLocal(dto.local());
        evento.setData(dto.data());
        evento.setHora(dto.hora());
        return evento;
    }
    public static EventoOutputDTO eventoDTO(Evento model) {
        return new EventoOutputDTO(model.getIdEvento(),model.getNome(),model.getLocal(),model.getData(),model.getHora());

    }
}
