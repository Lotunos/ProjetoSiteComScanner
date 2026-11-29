package Gerenciador.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ConvidadoOutputDTO(@NotBlank
                                 String nome,
                                 @NotBlank
                                 @Size(min = 11, max = 11, message = "O telefone tem que ter DDD")
                                 Long telefone,
                                 @NotBlank
                                 Short quantidade,
                                 @NotBlank
                                 Short mesa,
                                 @NotBlank
                                 String nomeEvento) {
}
