package pe.edu.aacd.cna.service.impl;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.dto.request.UsuarioRequest;
import pe.edu.aacd.cna.dto.response.UsuarioResponse;
import pe.edu.aacd.cna.entity.Usuario;
import pe.edu.aacd.cna.entity.enums.RolUsuario;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.DuplicateResourceException;
import pe.edu.aacd.cna.exception.ResourceNotFoundException;
import pe.edu.aacd.cna.mapper.UsuarioMapper;
import pe.edu.aacd.cna.repository.UsuarioRepository;
import pe.edu.aacd.cna.service.UsuarioAdminService;

@Service
public class UsuarioAdminServiceImpl implements UsuarioAdminService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;

    public UsuarioAdminServiceImpl(
            UsuarioRepository usuarioRepository,
            UsuarioMapper usuarioMapper,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioMapper = usuarioMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAllByOrderByUsuarioAsc().stream().map(usuarioMapper::toResponse).toList();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public UsuarioResponse crear(UsuarioRequest request) {
        if (request.password() == null || request.password().isBlank() || request.password().length() < 8) {
            throw new BusinessRuleException("La contraseña es obligatoria y debe tener al menos 8 caracteres.");
        }
        if (usuarioRepository.existsByUsuarioIgnoreCase(request.usuario().trim())) {
            throw new DuplicateResourceException("Ya existe un usuario con ese nombre.");
        }
        Usuario usuario = new Usuario();
        usuario.setUsuario(request.usuario().trim());
        usuario.setPassword(passwordEncoder.encode(request.password()));
        usuario.setRol(request.rol());
        usuario.setEstado(Boolean.TRUE.equals(request.estado()));
        return usuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest request) {
        Usuario usuario = buscar(id);
        usuarioRepository.findByUsuario(request.usuario().trim())
                .filter(existente -> !existente.getId().equals(id))
                .ifPresent(existente -> {
                    throw new DuplicateResourceException("Ya existe un usuario con ese nombre.");
                });
        if (!usuario.getUsuario().equalsIgnoreCase(request.usuario().trim())
                && usuarioRepository.existsByUsuarioIgnoreCase(request.usuario().trim())) {
            throw new DuplicateResourceException("Ya existe un usuario con ese nombre.");
        }
        boolean nuevoEstado = Boolean.TRUE.equals(request.estado());
        protegerUltimoAdmin(usuario, request.rol(), nuevoEstado);
        usuario.setUsuario(request.usuario().trim());
        usuario.setRol(request.rol());
        usuario.setEstado(nuevoEstado);
        if (request.password() != null && !request.password().isBlank()) {
            if (request.password().length() < 8) {
                throw new BusinessRuleException("La contraseña debe tener al menos 8 caracteres.");
            }
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }
        return usuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public void eliminar(Long id) {
        Usuario usuario = buscar(id);
        if (usuario.getRol() == RolUsuario.ROLE_ADMIN
                && usuario.isEstado()
                && usuarioRepository.countByRolAndEstadoTrue(RolUsuario.ROLE_ADMIN) <= 1) {
            throw new BusinessRuleException("Debe permanecer al menos un administrador activo.");
        }
        usuarioRepository.delete(usuario);
    }

    private void protegerUltimoAdmin(Usuario actual, RolUsuario nuevoRol, boolean nuevoEstado) {
        boolean dejaDeSerAdminActivo = actual.getRol() == RolUsuario.ROLE_ADMIN
                && actual.isEstado()
                && (nuevoRol != RolUsuario.ROLE_ADMIN || !nuevoEstado);
        if (dejaDeSerAdminActivo && usuarioRepository.countByRolAndEstadoTrue(RolUsuario.ROLE_ADMIN) <= 1) {
            throw new BusinessRuleException("Debe permanecer al menos un administrador activo.");
        }
    }

    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado."));
    }
}
