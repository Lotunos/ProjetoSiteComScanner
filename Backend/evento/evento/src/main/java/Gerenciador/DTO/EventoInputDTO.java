package Gerenciador.DTO;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record EventoInputDTO(@NotBlank
                             String nome,
                             @NotBlank
                             String local,
                             @NotNull
                             @Schema(type = "string", pattern = "dd/MM/yyyy", example = "dd/MM/yyyy") //TODO: Apenas para o swagger
                             @JsonFormat(shape=JsonFormat.Shape.STRING, pattern = "dd/MM/yyyy")
                             LocalDate data,
                             @NotNull
                             @Schema(type = "string", pattern = "HH:mm", example = "HH:mm") //TODO: Apenas para o swagger
                             @JsonFormat(shape=JsonFormat.Shape.STRING, pattern = "HH:mm")
                             LocalTime hora) {
}
