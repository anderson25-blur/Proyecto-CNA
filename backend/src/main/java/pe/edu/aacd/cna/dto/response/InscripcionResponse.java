package pe.edu.aacd.cna.dto.response;

public record InscripcionResponse(
        Long id,
        String codigo,
        String fecha,
        String estado,
        String dni,
        String nombres,
        String apellidos,
        String colegio,
        Long institucionEducativaId,
        String celular,
        Long programaId,
        String programa,
        Long convocatoriaId,
        String convocatoria
) {
}
