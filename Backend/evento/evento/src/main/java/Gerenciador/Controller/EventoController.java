package Gerenciador.Controller;

import Gerenciador.DTO.EventoOutputDTO;
import Gerenciador.Model.Evento;
import Gerenciador.DTO.EventoInputDTO;
import Gerenciador.Service.EventoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/eventos")
public class EventoController {
    private final EventoService service;
    public EventoController(EventoService service) {
        this.service = service;
    }
    @PostMapping("/criar")
    public ResponseEntity<Evento> criar(@RequestBody @Valid EventoInputDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dto));
    }
    @PutMapping("/atualizar/{id}")
    public ResponseEntity<Evento> atualizar(@PathVariable Integer id,@RequestBody @Valid EventoInputDTO dto) {
        return ResponseEntity.ok(service.atualizar(id,dto));
    }
    @DeleteMapping("/deletar/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Integer id) {
        service.deletar(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/listar")
    public ResponseEntity<List<EventoOutputDTO>> listar() {
        return ResponseEntity.ok(service.listarEventos());
    }
    @GetMapping("/pegar/{id}")
    public ResponseEntity<Evento> buscar(@PathVariable Integer id) {
        return ResponseEntity.ok(service.buscarEvento(id));
    }
}
