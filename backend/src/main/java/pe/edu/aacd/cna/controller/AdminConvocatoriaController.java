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
import pe.edu.aacd.cna.dto.request.ConvocatoriaRequest;
import pe.edu.aacd.cna.dto.response.ConvocatoriaResponse;
import pe.edu.aacd.cna.service.ConvocatoriaService;

@RestController
@RequestMapping("/api/admin/convocatorias")
public class AdminConvocatoriaController {

    private final ConvocatoriaService convocatoriaService;

    public AdminConvocatoriaController(ConvocatoriaService convocatoriaService) {
        this.convocatoriaService = convocatoriaService;
    }

    @GetMapping
    public List<ConvocatoriaResponse> listar() {
        return convocatoriaService.listar();
    }

    @PostMapping
    public ResponseEntity<ConvocatoriaResponse> crear(@Valid @RequestBody ConvocatoriaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(convocatoriaService.crear(request));
    }

    @PutMapping("/{id}")
    public ConvocatoriaResponse actualizar(@PathVariable Long id, @Valid @RequestBody ConvocatoriaRequest request) {
        return convocatoriaService.actualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        convocatoriaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
