package pe.edu.aacd.cna.dto.response;

import java.util.List;

public record AuthResponse(
        String token,
        String tipo,
        UsuarioAuth user
) {
    public record UsuarioAuth(String usuario, String rol, List<String> permisos) {
    }
}
