package pe.edu.aacd.cna.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;

public interface InscripcionRepository extends JpaRepository<Inscripcion, Long>, JpaSpecificationExecutor<Inscripcion> {

    boolean existsByPostulanteIdAndConvocatoriaId(Long postulanteId, Long convocatoriaId);

    long countByEstado(EstadoInscripcion estado);

    long countByFechaBetween(LocalDateTime desde, LocalDateTime hasta);

    @EntityGraph(attributePaths = {"postulante", "programa", "convocatoria"})
    List<Inscripcion> findTop5ByOrderByFechaDesc();

    @Query("""
            select p.nombre, count(i.id)
            from Inscripcion i
            join i.programa p
            group by p.nombre
            order by p.nombre
            """)
    List<Object[]> contarPorPrograma();
}
