package pe.edu.aacd.cna.dto.response;

public record InstitucionEducativaResponse(
        Long id,
        String codigoModular,
        String anexo,
        String codigoLocal,
        String nombre,
        String nivelModalidad,
        String tipoGestion,
        String departamento,
        String provincia,
        String distrito
) {
}
