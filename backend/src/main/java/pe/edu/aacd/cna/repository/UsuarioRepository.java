package pe.edu.aacd.cna.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.aacd.cna.entity.Usuario;
import pe.edu.aacd.cna.entity.enums.RolUsuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByUsuario(String usuario);

    boolean existsByUsuarioIgnoreCase(String usuario);

    long countByRolAndEstadoTrue(RolUsuario rol);

    List<Usuario> findAllByOrderByUsuarioAsc();
}
