package pe.edu.aacd.cna.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.aacd.cna.entity.ProgramaEstudio;

public interface ProgramaEstudioRepository extends JpaRepository<ProgramaEstudio, Long> {

    Optional<ProgramaEstudio> findByNombreIgnoreCase(String nombre);

    List<ProgramaEstudio> findByEstadoTrueOrderByNombreAsc();

    List<ProgramaEstudio> findAllByOrderByNombreAsc();

    long countByEstadoTrue();
}
