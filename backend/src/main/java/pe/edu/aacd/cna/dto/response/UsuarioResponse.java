package pe.edu.aacd.cna.dto.response;

public record UsuarioResponse(
        Long id,
        String usuario,
        String rol,
        boolean estado
) {
}
