package pe.edu.aacd.cna.dto.response;

public record ProgramaEstudioResponse(
        Long id,
        String nombre,
        String descripcion,
        boolean estado
) {
}
