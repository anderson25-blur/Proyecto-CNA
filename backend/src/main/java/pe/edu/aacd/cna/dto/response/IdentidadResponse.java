package pe.edu.aacd.cna.dto.response;

public record IdentidadResponse(
        String dni,
        String nombres,
        String apellidos,
        String apellidoPaterno,
        String apellidoMaterno,
        boolean verificado,
        String mensaje
) {
}
