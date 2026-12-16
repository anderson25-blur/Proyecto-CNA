package pe.edu.aacd.cna.mapper;

import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.dto.response.ProgramaEstudioResponse;
import pe.edu.aacd.cna.entity.ProgramaEstudio;

@Component
public class ProgramaEstudioMapper {

    public ProgramaEstudioResponse toResponse(ProgramaEstudio programa) {
        return new ProgramaEstudioResponse(
                programa.getId(),
                programa.getNombre(),
                programa.getDescripcion(),
                programa.isEstado()
        );
    }
}
