package Gerenciador.DTO;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ConvidadoInputDTO(
        UUID idConvidado,
        @NotBlank
        String nome,
        @NotBlank
        @Size(min = 11, max = 11, message = "O telefone tem que ter DDD")
        Long telefone,
        @NotBlank
        Short quantidade,
        @NotBlank
        Short mesa,
        @NotBlank
        Integer idEvento
        ) {
}
