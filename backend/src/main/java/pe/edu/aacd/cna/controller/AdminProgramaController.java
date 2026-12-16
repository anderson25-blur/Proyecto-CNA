package pe.edu.aacd.cna.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import pe.edu.aacd.cna.dto.request.ProgramaEstudioRequest;
import pe.edu.aacd.cna.dto.response.ProgramaEstudioResponse;
import pe.edu.aacd.cna.service.ProgramaEstudioService;

@RestController
@RequestMapping("/api/admin/programas")
public class AdminProgramaController {

    private final ProgramaEstudioService programaEstudioService;

    public AdminProgramaController(ProgramaEstudioService programaEstudioService) {
        this.programaEstudioService = programaEstudioService;
    }

    @GetMapping
    public List<ProgramaEstudioResponse> listar() {
        return programaEstudioService.listarTodos();
    }

    @GetMapping("/{id}")
    public ProgramaEstudioResponse obtener(@PathVariable Long id) {
        return programaEstudioService.obtener(id);
    }

    @PostMapping
    public ResponseEntity<ProgramaEstudioResponse> crear(@Valid @RequestBody ProgramaEstudioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(programaEstudioService.crear(request));
    }

    @PutMapping("/{id}")
    public ProgramaEstudioResponse actualizar(@PathVariable Long id, @Valid @RequestBody ProgramaEstudioRequest request) {
        return programaEstudioService.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        programaEstudioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
