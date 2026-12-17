package pe.edu.aacd.cna.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.aacd.cna.dto.request.InscripcionPublicaRequest;
import pe.edu.aacd.cna.dto.response.ConvocatoriaResponse;
import pe.edu.aacd.cna.dto.response.IdentidadResponse;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.dto.response.InstitucionEducativaResponse;
import pe.edu.aacd.cna.dto.response.ProgramaEstudioResponse;
import pe.edu.aacd.cna.service.ConvocatoriaService;
import pe.edu.aacd.cna.service.IdentidadService;
import pe.edu.aacd.cna.service.InscripcionPublicaService;
import pe.edu.aacd.cna.service.InstitucionEducativaService;
import pe.edu.aacd.cna.service.ProgramaEstudioService;

@RestController
@RequestMapping("/api/public")
public class PublicInscripcionController {

    private final IdentidadService identidadService;
    private final InscripcionPublicaService inscripcionPublicaService;
    private final ProgramaEstudioService programaEstudioService;
    private final ConvocatoriaService convocatoriaService;
    private final InstitucionEducativaService institucionEducativaService;

    public PublicInscripcionController(
            IdentidadService identidadService,
            InscripcionPublicaService inscripcionPublicaService,
            ProgramaEstudioService programaEstudioService,
            ConvocatoriaService convocatoriaService,
            InstitucionEducativaService institucionEducativaService
    ) {
        this.identidadService = identidadService;
        this.inscripcionPublicaService = inscripcionPublicaService;
        this.programaEstudioService = programaEstudioService;
        this.convocatoriaService = convocatoriaService;
        this.institucionEducativaService = institucionEducativaService;
    }

    @GetMapping("/identidad/{dni}")
    public IdentidadResponse consultarIdentidad(@PathVariable String dni) {
        return identidadService.consultar(dni);
    }

    @GetMapping("/programas")
    public List<ProgramaEstudioResponse> programas() {
        return programaEstudioService.listarActivos();
    }

    @GetMapping("/instituciones")
    public List<InstitucionEducativaResponse> buscarInstituciones(
            @RequestParam(name = "termino", required = false) String termino
    ) {
        return institucionEducativaService.buscarActivas(termino);
    }

    @GetMapping("/convocatoria")
    public ConvocatoriaResponse convocatoriaActiva() {
        return convocatoriaService.obtenerActiva();
    }

    @PostMapping("/inscripciones")
    public ResponseEntity<InscripcionResponse> registrar(@Valid @RequestBody InscripcionPublicaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inscripcionPublicaService.registrar(request));
    }
}
