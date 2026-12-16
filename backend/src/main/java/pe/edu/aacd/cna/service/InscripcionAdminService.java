package pe.edu.aacd.cna.service;

import pe.edu.aacd.cna.dto.request.InscripcionUpdateRequest;
import pe.edu.aacd.cna.dto.response.DashboardResumenResponse;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.dto.response.PageResponse;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.export.ArchivoExportado;

public interface InscripcionAdminService {

    DashboardResumenResponse resumen();

    PageResponse<InscripcionResponse> listar(
            String q,
            Long programaId,
            EstadoInscripcion estado,
            Long convocatoriaId,
            int page,
            int size,
            String sortBy,
            String sortDir
    );

    InscripcionResponse detalle(Long id);

    InscripcionResponse actualizar(Long id, InscripcionUpdateRequest request);

    InscripcionResponse anular(Long id);

    void eliminar(Long id);

    ArchivoExportado exportar(
            String formato,
            String q,
            Long programaId,
            EstadoInscripcion estado,
            Long convocatoriaId
    );
}
