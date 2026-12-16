package pe.edu.aacd.cna.mapper;

import java.time.format.DateTimeFormatter;

import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.entity.Inscripcion;

@Component
public class InscripcionMapper {

    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    public InscripcionResponse toResponse(Inscripcion inscripcion) {
        return new InscripcionResponse(
                inscripcion.getId(),
                codigo(inscripcion.getId()),
                inscripcion.getFecha().format(FECHA),
                inscripcion.getEstado().name(),
                inscripcion.getPostulante().getDni(),
                inscripcion.getPostulante().getNombres(),
                inscripcion.getPostulante().getApellidos(),
                inscripcion.getPostulante().getColegio(),
                inscripcion.getPostulante().getCelular(),
                inscripcion.getPrograma().getId(),
                inscripcion.getPrograma().getNombre(),
                inscripcion.getConvocatoria().getId(),
                inscripcion.getConvocatoria().getNombre()
        );
    }

    public static String codigo(Long id) {
        return "CNA-" + String.format("%06d", id);
    }
}
