package pe.edu.aacd.cna.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;

public record ConvocatoriaRequest(
        @NotBlank(message = "El nombre de la convocatoria es obligatorio")
        @Size(max = 120, message = "El nombre no puede superar 120 caracteres")
        String nombre,
        @NotNull(message = "La fecha de inicio es obligatoria")
        LocalDate fechaInicio,
        @NotNull(message = "La fecha de fin es obligatoria")
        LocalDate fechaFin,
        @NotNull(message = "El estado de la convocatoria es obligatorio")
        EstadoConvocatoria estado
) {
}
