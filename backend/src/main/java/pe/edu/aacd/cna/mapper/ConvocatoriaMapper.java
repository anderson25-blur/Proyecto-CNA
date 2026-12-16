package pe.edu.aacd.cna.mapper;

import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.dto.response.ConvocatoriaResponse;
import pe.edu.aacd.cna.entity.Convocatoria;

@Component
public class ConvocatoriaMapper {

    public ConvocatoriaResponse toResponse(Convocatoria convocatoria) {
        return new ConvocatoriaResponse(
                convocatoria.getId(),
                convocatoria.getNombre(),
                convocatoria.getFechaInicio(),
                convocatoria.getFechaFin(),
                convocatoria.getEstado().name()
        );
    }
}
