package pe.edu.aacd.cna.service.impl;

import java.util.List;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

import pe.edu.aacd.cna.dto.request.LoginRequest;
import pe.edu.aacd.cna.dto.response.AuthResponse;
import pe.edu.aacd.cna.entity.Usuario;
import pe.edu.aacd.cna.entity.enums.RolUsuario;
import pe.edu.aacd.cna.repository.UsuarioRepository;
import pe.edu.aacd.cna.security.JwtService;
import pe.edu.aacd.cna.service.AuthService;

@Service
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;

    public AuthServiceImpl(
            AuthenticationManager authenticationManager,
            UsuarioRepository usuarioRepository,
            JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.usuario().trim(), request.password())
            );
        } catch (DisabledException ex) {
            throw ex;
        } catch (AuthenticationException ex) {
            throw new BadCredentialsException("Usuario o contraseña incorrectos.");
        }
        Usuario usuario = usuarioRepository.findByUsuario(request.usuario().trim())
                .orElseThrow(() -> new BadCredentialsException("Usuario o contraseña incorrectos."));
        String token = jwtService.generate(usuario.getUsuario(), usuario.getRol().name());
        return new AuthResponse(
                token,
                "Bearer",
                new AuthResponse.UsuarioAuth(usuario.getUsuario(), usuario.getRol().name(), permisos(usuario.getRol()))
        );
    }

    private List<String> permisos(RolUsuario rol) {
        return switch (rol) {
            case ROLE_ADMIN -> List.of(
                    "DASHBOARD_VER", "INSCRIPCION_VER", "INSCRIPCION_EDITAR", "INSCRIPCION_ANULAR",
                    "INSCRIPCION_ELIMINAR", "EXPORTAR", "PROGRAMA_CRUD", "CONVOCATORIA_CRUD", "USUARIO_CRUD"
            );
            case ROLE_OPERADOR -> List.of(
                    "DASHBOARD_VER", "INSCRIPCION_VER", "INSCRIPCION_EDITAR", "INSCRIPCION_ANULAR", "EXPORTAR"
            );
            case ROLE_CONSULTA -> List.of("DASHBOARD_VER", "INSCRIPCION_VER", "EXPORTAR");
        };
    }
}
