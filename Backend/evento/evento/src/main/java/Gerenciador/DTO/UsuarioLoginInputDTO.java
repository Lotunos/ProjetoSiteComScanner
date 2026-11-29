package Gerenciador.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UsuarioLoginInputDTO(
        @Size(max=100)
        @NotBlank
        @Email(message = "Formato de e-mail inválido")
        String login,
        @Size(min=8, max=12)
        @NotBlank
        String senha) {
}
