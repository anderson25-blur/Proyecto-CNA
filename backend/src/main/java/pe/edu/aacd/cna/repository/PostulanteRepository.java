package pe.edu.aacd.cna.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import pe.edu.aacd.cna.entity.Postulante;

public interface PostulanteRepository extends JpaRepository<Postulante, Long> {

    Optional<Postulante> findByDni(String dni);
}
