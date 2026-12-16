package pe.edu.aacd.cna.controller;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.aacd.cna.dto.request.InscripcionUpdateRequest;
import pe.edu.aacd.cna.dto.response.ConvocatoriaResponse;
import pe.edu.aacd.cna.dto.response.DashboardResumenResponse;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.dto.response.PageResponse;
import pe.edu.aacd.cna.dto.response.ProgramaEstudioResponse;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.export.ArchivoExportado;
import pe.edu.aacd.cna.service.ConvocatoriaService;
import pe.edu.aacd.cna.service.InscripcionAdminService;
import pe.edu.aacd.cna.service.ProgramaEstudioService;

@RestController
@RequestMapping("/api/admin")
public class AdminInscripcionController {

    private final InscripcionAdminService inscripcionAdminService;
    private final ProgramaEstudioService programaEstudioService;
    private final ConvocatoriaService convocatoriaService;

    public AdminInscripcionController(
            InscripcionAdminService inscripcionAdminService,
            ProgramaEstudioService programaEstudioService,
            ConvocatoriaService convocatoriaService
    ) {
        this.inscripcionAdminService = inscripcionAdminService;
        this.programaEstudioService = programaEstudioService;
        this.convocatoriaService = convocatoriaService;
    }

    @GetMapping("/catalogos/programas")
    public List<ProgramaEstudioResponse> catalogoProgramas() {
        return programaEstudioService.listarCatalogo();
    }

    @GetMapping("/catalogos/convocatorias")
    public List<ConvocatoriaResponse> catalogoConvocatorias() {
        return convocatoriaService.listarCatalogo();
    }

    @GetMapping("/dashboard")
    public DashboardResumenResponse dashboard() {
        return inscripcionAdminService.resumen();
    }

    @GetMapping("/inscripciones")
    public PageResponse<InscripcionResponse> listar(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long programaId,
            @RequestParam(required = false) EstadoInscripcion estado,
            @RequestParam(required = false) Long convocatoriaId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "fecha") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        String criterio = q != null && !q.isBlank() ? q : search;
        return inscripcionAdminService.listar(criterio, programaId, estado, convocatoriaId, page, size, sortBy, sortDir);
    }

    @GetMapping("/inscripciones/export")
    public ResponseEntity<byte[]> exportar(
            @RequestParam String formato,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long programaId,
            @RequestParam(required = false) EstadoInscripcion estado,
            @RequestParam(required = false) Long convocatoriaId
    ) {
        String criterio = q != null && !q.isBlank() ? q : search;
        ArchivoExportado archivo = inscripcionAdminService.exportar(formato, criterio, programaId, estado, convocatoriaId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + archivo.nombre() + "\"")
                .contentType(MediaType.parseMediaType(archivo.contentType()))
                .body(archivo.contenido());
    }

    @GetMapping("/inscripciones/{id}")
    public InscripcionResponse detalle(@PathVariable Long id) {
        return inscripcionAdminService.detalle(id);
    }

    @PutMapping("/inscripciones/{id}")
    public InscripcionResponse actualizar(@PathVariable Long id, @Valid @RequestBody InscripcionUpdateRequest request) {
        return inscripcionAdminService.actualizar(id, request);
    }

    @PatchMapping("/inscripciones/{id}/anular")
    public InscripcionResponse anular(@PathVariable Long id) {
        return inscripcionAdminService.anular(id);
    }

    @DeleteMapping("/inscripciones/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        inscripcionAdminService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
