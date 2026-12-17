package pe.edu.aacd.cna.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import pe.edu.aacd.cna.entity.InstitucionEducativa;

public interface InstitucionEducativaRepository extends JpaRepository<InstitucionEducativa, Long> {

    @Query("""
            SELECT i
            FROM InstitucionEducativa i
            WHERE i.activo = true
              AND (
                    LOWER(i.nombre) LIKE LOWER(CONCAT('%', :criterio, '%'))
                    OR i.codigoModular LIKE CONCAT('%', :criterio, '%')
                    OR i.codigoLocal LIKE CONCAT('%', :criterio, '%')
                    OR LOWER(COALESCE(i.distrito, '')) LIKE LOWER(CONCAT('%', :criterio, '%'))
                    OR LOWER(COALESCE(i.provincia, '')) LIKE LOWER(CONCAT('%', :criterio, '%'))
              )
            ORDER BY i.nombre ASC, i.codigoModular ASC, i.codigoLocal ASC
            """)
    List<InstitucionEducativa> buscarActivas(@Param("criterio") String criterio, Pageable pageable);
}
