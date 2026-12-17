package pe.edu.aacd.cna.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.dto.request.InscripcionUpdateRequest;
import pe.edu.aacd.cna.dto.response.DashboardResumenResponse;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.dto.response.PageResponse;
import pe.edu.aacd.cna.entity.Convocatoria;
import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.InstitucionEducativa;
import pe.edu.aacd.cna.entity.Postulante;
import pe.edu.aacd.cna.entity.ProgramaEstudio;
import pe.edu.aacd.cna.entity.enums.EstadoConvocatoria;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.ExportException;
import pe.edu.aacd.cna.exception.ResourceNotFoundException;
import pe.edu.aacd.cna.export.ArchivoExportado;
import pe.edu.aacd.cna.export.ReporteExportFactory;
import pe.edu.aacd.cna.export.ReporteExportStrategy;
import pe.edu.aacd.cna.export.ReporteMetadata;
import pe.edu.aacd.cna.mapper.InscripcionMapper;
import pe.edu.aacd.cna.repository.ConvocatoriaRepository;
import pe.edu.aacd.cna.repository.InscripcionRepository;
import pe.edu.aacd.cna.repository.InstitucionEducativaRepository;
import pe.edu.aacd.cna.repository.ProgramaEstudioRepository;
import pe.edu.aacd.cna.repository.specification.InscripcionSpecification;
import pe.edu.aacd.cna.service.InscripcionAdminService;
import pe.edu.aacd.cna.validation.CelularPeruano;

@Service
public class InscripcionAdminServiceImpl implements InscripcionAdminService {

    private static final int MAX_PAGE = 100;
    private static final int MAX_EXPORT = 5000;

    private final InscripcionRepository inscripcionRepository;
    private final ProgramaEstudioRepository programaEstudioRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final InstitucionEducativaRepository institucionRepository;
    private final InscripcionMapper inscripcionMapper;
    private final ReporteExportFactory reporteExportFactory;

    public InscripcionAdminServiceImpl(
            InscripcionRepository inscripcionRepository,
            ProgramaEstudioRepository programaEstudioRepository,
            ConvocatoriaRepository convocatoriaRepository,
            InstitucionEducativaRepository institucionRepository,
            InscripcionMapper inscripcionMapper,
            ReporteExportFactory reporteExportFactory
    ) {
        this.inscripcionRepository = inscripcionRepository;
        this.programaEstudioRepository = programaEstudioRepository;
        this.convocatoriaRepository = convocatoriaRepository;
        this.institucionRepository = institucionRepository;
        this.inscripcionMapper = inscripcionMapper;
        this.reporteExportFactory = reporteExportFactory;
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CONSULTA')")
    @Transactional(readOnly = true)
    public DashboardResumenResponse resumen() {
        long registradas = inscripcionRepository.countByEstado(EstadoInscripcion.REGISTRADA);
        long verificadas = inscripcionRepository.countByEstado(EstadoInscripcion.VERIFICADA);
        long anuladas = inscripcionRepository.countByEstado(EstadoInscripcion.ANULADA);
        Map<String, Long> conteo = new HashMap<>();
        for (Object[] row : inscripcionRepository.contarPorPrograma()) {
            conteo.put(String.valueOf(row[0]), asLong(row[1]));
        }
        List<DashboardResumenResponse.ConteoPrograma> porPrograma = programaEstudioRepository.findAllByOrderByNombreAsc()
                .stream()
                .map(programa -> new DashboardResumenResponse.ConteoPrograma(
                        programa.getNombre(),
                        conteo.getOrDefault(programa.getNombre(), 0L)
                ))
                .toList();
        LocalDate hoy = LocalDate.now();
        long inscritosHoy = inscripcionRepository.countByFechaBetween(hoy.atStartOfDay(), hoy.plusDays(1).atStartOfDay());
        String convocatoriaVigente = convocatoriaRepository
                .findFirstByEstadoOrderByFechaInicioDesc(EstadoConvocatoria.ACTIVA)
                .map(Convocatoria::getNombre)
                .orElse(null);
        List<InscripcionResponse> recientes = inscripcionRepository.findTop5ByOrderByFechaDesc().stream()
                .map(inscripcionMapper::toResponse)
                .toList();
        return new DashboardResumenResponse(
                inscripcionRepository.count(),
                inscritosHoy,
                programaEstudioRepository.countByEstadoTrue(),
                convocatoriaVigente,
                registradas,
                verificadas,
                anuladas,
                porPrograma,
                List.of(
                        new DashboardResumenResponse.ConteoEstado("REGISTRADA", registradas),
                        new DashboardResumenResponse.ConteoEstado("VERIFICADA", verificadas),
                        new DashboardResumenResponse.ConteoEstado("ANULADA", anuladas)
                ),
                recientes
        );
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CONSULTA')")
    @Transactional(readOnly = true)
    public PageResponse<InscripcionResponse> listar(
            String q,
            Long programaId,
            EstadoInscripcion estado,
            Long convocatoriaId,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE);
        Sort sort = InscripcionSpecification.ordenar(sortBy, sortDir);
        Page<Inscripcion> result = inscripcionRepository.findAll(
                InscripcionSpecification.conFiltros(q, programaId, estado, convocatoriaId),
                PageRequest.of(safePage, safeSize, sort)
        );
        List<InscripcionResponse> content = result.getContent().stream().map(inscripcionMapper::toResponse).toList();
        return new PageResponse<>(content, result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CONSULTA')")
    @Transactional(readOnly = true)
    public InscripcionResponse detalle(Long id) {
        return inscripcionMapper.toResponse(buscar(id));
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    @Transactional
    public InscripcionResponse actualizar(Long id, InscripcionUpdateRequest request) {
        CelularPeruano.validar(request.celular());
        Inscripcion inscripcion = buscar(id);
        if (inscripcion.getEstado() == EstadoInscripcion.ANULADA) {
            throw new BusinessRuleException("No se puede editar una inscripción anulada.");
        }
        if (request.estado() == EstadoInscripcion.ANULADA) {
            throw new BusinessRuleException("Para anular una inscripción utilice la acción Anular.");
        }
        ProgramaEstudio programa = programaEstudioRepository.findById(request.programaId())
                .orElseThrow(() -> new ResourceNotFoundException("El programa de estudio seleccionado no existe."));
        if (!programa.isEstado() && !programa.getId().equals(inscripcion.getPrograma().getId())) {
            throw new BusinessRuleException("El programa de estudio seleccionado no está disponible.");
        }
        InstitucionEducativa institucion = institucionRepository.findById(request.institucionEducativaId())
                .orElseThrow(() -> new ResourceNotFoundException("La institución educativa seleccionada no existe."));
        if (!institucion.isActivo()) {
            throw new BusinessRuleException("La institución educativa seleccionada no está activa en el padrón.");
        }

        Postulante postulante = inscripcion.getPostulante();
        postulante.setNombres(request.nombres().trim());
        postulante.setApellidos(request.apellidos().trim());
        postulante.setInstitucionEducativa(institucion);
        postulante.setColegio(institucion.getNombre());
        postulante.setCelular(request.celular());
        inscripcion.setPrograma(programa);
        inscripcion.setEstado(request.estado());
        return inscripcionMapper.toResponse(inscripcionRepository.save(inscripcion));
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR')")
    @Transactional
    public InscripcionResponse anular(Long id) {
        Inscripcion inscripcion = buscar(id);
        if (inscripcion.getEstado() == EstadoInscripcion.ANULADA) {
            throw new BusinessRuleException("La inscripción ya se encuentra anulada.");
        }
        inscripcion.setEstado(EstadoInscripcion.ANULADA);
        return inscripcionMapper.toResponse(inscripcionRepository.save(inscripcion));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public void eliminar(Long id) {
        if (!inscripcionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Inscripción no encontrada.");
        }
        inscripcionRepository.deleteById(id);
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CONSULTA')")
    @Transactional(readOnly = true)
    public ArchivoExportado exportar(
            String formato,
            String q,
            Long programaId,
            EstadoInscripcion estado,
            Long convocatoriaId
    ) {
        Specification<Inscripcion> specification = InscripcionSpecification.conFiltros(q, programaId, estado, convocatoriaId);
        List<Inscripcion> registros = inscripcionRepository.findAll(specification, InscripcionSpecification.ordenar("fecha", "desc"));
        if (registros.size() > MAX_EXPORT) {
            throw new BusinessRuleException("El reporte supera el límite de 5000 registros. Aplique más filtros.");
        }
        List<InscripcionResponse> filas = registros.stream().map(inscripcionMapper::toResponse).toList();
        ReporteExportStrategy strategy = reporteExportFactory.obtener(formato);
        ReporteMetadata metadata = new ReporteMetadata(
                describirFiltros(q, programaId, estado, convocatoriaId),
                LocalDateTime.now()
        );
        try {
            return new ArchivoExportado(strategy.exportar(filas, metadata), strategy.contentType(), strategy.nombreArchivo());
        } catch (ExportException ex) {
            throw ex;
        } catch (RuntimeException ex) {
            throw new ExportException("No se pudo generar el reporte.", ex);
        }
    }

    private Inscripcion buscar(Long id) {
        return inscripcionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inscripción no encontrada."));
    }

    private String describirFiltros(String q, Long programaId, EstadoInscripcion estado, Long convocatoriaId) {
        List<String> partes = new ArrayList<>();
        if (q != null && !q.isBlank()) {
            partes.add("Búsqueda \"" + q.trim() + "\"");
        }
        if (programaId != null) {
            partes.add("Programa: " + programaEstudioRepository.findById(programaId)
                    .map(ProgramaEstudio::getNombre)
                    .orElse("no encontrado"));
        }
        if (estado != null) {
            partes.add("Estado: " + estado.name());
        }
        if (convocatoriaId != null) {
            partes.add("Convocatoria: " + convocatoriaRepository.findById(convocatoriaId)
                    .map(Convocatoria::getNombre)
                    .orElse("no encontrada"));
        }
        return partes.isEmpty() ? "Sin filtros (todas las inscripciones)" : String.join(" · ", partes);
    }

    private long asLong(Object value) {
        return value instanceof Number number ? number.longValue() : 0L;
    }
}
