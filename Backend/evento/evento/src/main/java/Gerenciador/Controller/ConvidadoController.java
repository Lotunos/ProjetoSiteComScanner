package Gerenciador.Controller;

import Gerenciador.DTO.ConvidadoOutputDTO;
import Gerenciador.Model.Convidado;
import Gerenciador.DTO.ConvidadoInputDTO;
import Gerenciador.Service.ConvidadoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/convidado")
public class ConvidadoController {
    private final ConvidadoService service;
    public ConvidadoController(ConvidadoService service) {

        this.service = service;
    }
    @PostMapping("/criar")
    public ResponseEntity<ConvidadoInputDTO> criar(@RequestBody @Valid ConvidadoInputDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dto));
    }

    @PutMapping("/atualizar/{idConvidado}")
    public ResponseEntity<Convidado> atualizar(@PathVariable UUID idConvidado, @RequestBody @Valid ConvidadoInputDTO dto) {
        return ResponseEntity.ok(service.atualizar(idConvidado,dto));
    }
    @DeleteMapping("/deletar/{telefone}")
    public ResponseEntity<Void> deletar(@PathVariable Long telefone) {
        service.deletar(telefone);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/listar/{eventoId}")
    public ResponseEntity<List<ConvidadoOutputDTO>> buscar(@PathVariable Integer eventoId,
                                                           @RequestParam(required=false) String nome,
                                                           @RequestParam(required=false) Long telefone) {
        return ResponseEntity.ok(service.buscarConvidado(eventoId,nome,telefone));
    }
    @PutMapping("/atualizarviascanner")
    public ResponseEntity<ConvidadoOutputDTO> atualizarPeloScanner(@RequestBody @Valid ConvidadoInputDTO dto) {
        return ResponseEntity.ok(service.atualizarPeloScanner(dto));
    }
}
