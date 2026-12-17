package pe.edu.aacd.cna.service.impl;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.dto.response.InstitucionEducativaResponse;
import pe.edu.aacd.cna.entity.InstitucionEducativa;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.repository.InstitucionEducativaRepository;
import pe.edu.aacd.cna.service.InstitucionEducativaService;

@Service
public class InstitucionEducativaServiceImpl implements InstitucionEducativaService {

    private static final int LIMITE_RESULTADOS = 15;
    private static final int LONGITUD_MAXIMA_BUSQUEDA = 80;

    private final InstitucionEducativaRepository institucionRepository;

    public InstitucionEducativaServiceImpl(InstitucionEducativaRepository institucionRepository) {
        this.institucionRepository = institucionRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<InstitucionEducativaResponse> buscarActivas(String termino) {
        if (termino == null || termino.isBlank()) {
            return List.of();
        }

        String criterio = termino.trim();
        if (criterio.length() < 2) {
            return List.of();
        }
        if (criterio.length() > LONGITUD_MAXIMA_BUSQUEDA) {
            throw new BusinessRuleException("La búsqueda no puede superar 80 caracteres.");
        }

        return institucionRepository.buscarActivas(criterio, PageRequest.of(0, LIMITE_RESULTADOS))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private InstitucionEducativaResponse toResponse(InstitucionEducativa institucion) {
        return new InstitucionEducativaResponse(
                institucion.getId(),
                institucion.getCodigoModular(),
                institucion.getAnexo(),
                institucion.getCodigoLocal(),
                institucion.getNombre(),
                institucion.getNivelModalidad(),
                institucion.getTipoGestion(),
                institucion.getDepartamento(),
                institucion.getProvincia(),
                institucion.getDistrito()
        );
    }
}
