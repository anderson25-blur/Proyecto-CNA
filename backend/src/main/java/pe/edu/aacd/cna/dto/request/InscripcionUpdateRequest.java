package pe.edu.aacd.cna.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.validation.CelularPeruano;

public record InscripcionUpdateRequest(
        @NotBlank(message = "Los nombres son obligatorios")
        @Size(max = 120, message = "Los nombres no pueden superar 120 caracteres")
        String nombres,
        @NotBlank(message = "Los apellidos son obligatorios")
        @Size(max = 120, message = "Los apellidos no pueden superar 120 caracteres")
        String apellidos,
        @NotBlank(message = "El colegio es obligatorio")
        @Size(max = 180, message = "El colegio no puede superar 180 caracteres")
        String colegio,
        @NotBlank(message = "El celular es obligatorio")
        @Pattern(regexp = CelularPeruano.PATRON, message = CelularPeruano.MENSAJE)
        String celular,
        @NotNull(message = "Debe elegir un programa de estudio")
        Long programaId,
        @NotNull(message = "El estado es obligatorio")
        EstadoInscripcion estado
) {
}
