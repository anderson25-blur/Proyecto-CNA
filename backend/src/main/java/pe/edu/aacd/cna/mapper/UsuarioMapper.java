package pe.edu.aacd.cna.mapper;

import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.dto.response.UsuarioResponse;
import pe.edu.aacd.cna.entity.Usuario;

@Component
public class UsuarioMapper {

    public UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getUsuario(),
                usuario.getRol().name(),
                usuario.isEstado()
        );
    }
}
