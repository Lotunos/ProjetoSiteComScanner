package Gerenciador.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record UsuarioRegistroDTO(@Size(max=100, min=5)
                                 @Email(message="Formato inválido")
                                 String login,
                                 @Size(max=12, min=8)
                                 String senha
                                 ) {
}
