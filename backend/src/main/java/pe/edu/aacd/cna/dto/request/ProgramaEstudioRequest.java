package pe.edu.aacd.cna.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProgramaEstudioRequest(
        @NotBlank(message = "El nombre del programa es obligatorio")
        @Size(max = 120, message = "El nombre no puede superar 120 caracteres")
        String nombre,
        @Size(max = 400, message = "La descripción no puede superar 400 caracteres")
        String descripcion,
        @NotNull(message = "Debe indicar si el programa está activo")
        Boolean estado
) {
}
