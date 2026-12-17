package pe.edu.aacd.cna.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import pe.edu.aacd.cna.validation.CelularPeruano;

public record InscripcionPublicaRequest(
        @NotBlank(message = "El DNI es obligatorio")
        @Pattern(regexp = "^\\d{8}$", message = "El DNI debe tener exactamente 8 dígitos")
        String dni,
        @NotBlank(message = "Los nombres son obligatorios")
        @Size(max = 120, message = "Los nombres no pueden superar 120 caracteres")
        String nombres,
        @NotBlank(message = "Los apellidos son obligatorios")
        @Size(max = 120, message = "Los apellidos no pueden superar 120 caracteres")
        String apellidos,
        @NotNull(message = "Debe seleccionar una institución educativa del catálogo")
        Long institucionEducativaId,
        @NotBlank(message = "El celular es obligatorio")
        @Pattern(regexp = CelularPeruano.PATRON, message = CelularPeruano.MENSAJE)
        String celular,
        @NotNull(message = "Debe elegir un programa de estudio")
        Long programaId
) {
}
