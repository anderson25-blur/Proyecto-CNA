package pe.edu.aacd.cna.dto.response;

import java.time.LocalDate;

public record ConvocatoriaResponse(
        Long id,
        String nombre,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        String estado
) {
}
