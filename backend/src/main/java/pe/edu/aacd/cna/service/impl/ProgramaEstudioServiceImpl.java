package pe.edu.aacd.cna.service.impl;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.dto.request.ProgramaEstudioRequest;
import pe.edu.aacd.cna.dto.response.ProgramaEstudioResponse;
import pe.edu.aacd.cna.entity.ProgramaEstudio;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.exception.DuplicateResourceException;
import pe.edu.aacd.cna.exception.ResourceNotFoundException;
import pe.edu.aacd.cna.mapper.ProgramaEstudioMapper;
import pe.edu.aacd.cna.repository.ProgramaEstudioRepository;
import pe.edu.aacd.cna.service.ProgramaEstudioService;

@Service
public class ProgramaEstudioServiceImpl implements ProgramaEstudioService {

    private final ProgramaEstudioRepository programaEstudioRepository;
    private final ProgramaEstudioMapper programaEstudioMapper;

    public ProgramaEstudioServiceImpl(
            ProgramaEstudioRepository programaEstudioRepository,
            ProgramaEstudioMapper programaEstudioMapper
    ) {
        this.programaEstudioRepository = programaEstudioRepository;
        this.programaEstudioMapper = programaEstudioMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProgramaEstudioResponse> listarActivos() {
        return programaEstudioRepository.findByEstadoTrueOrderByNombreAsc().stream()
                .map(programaEstudioMapper::toResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasAnyRole('ADMIN','OPERADOR','CONSULTA')")
    @Transactional(readOnly = true)
    public List<ProgramaEstudioResponse> listarCatalogo() {
        return programaEstudioRepository.findAllByOrderByNombreAsc().stream()
                .map(programaEstudioMapper::toResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<ProgramaEstudioResponse> listarTodos() {
        return programaEstudioRepository.findAllByOrderByNombreAsc().stream()
                .map(programaEstudioMapper::toResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public ProgramaEstudioResponse obtener(Long id) {
        return programaEstudioMapper.toResponse(buscar(id));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ProgramaEstudioResponse crear(ProgramaEstudioRequest request) {
        if (programaEstudioRepository.findByNombreIgnoreCase(request.nombre().trim()).isPresent()) {
            throw new DuplicateResourceException("Ya existe un programa de estudio con ese nombre.");
        }
        ProgramaEstudio programa = new ProgramaEstudio();
        aplicar(programa, request);
        return programaEstudioMapper.toResponse(programaEstudioRepository.save(programa));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ProgramaEstudioResponse actualizar(Long id, ProgramaEstudioRequest request) {
        ProgramaEstudio programa = buscar(id);
        programaEstudioRepository.findByNombreIgnoreCase(request.nombre().trim())
                .filter(existente -> !existente.getId().equals(id))
                .ifPresent(existente -> {
                    throw new DuplicateResourceException("Ya existe un programa de estudio con ese nombre.");
                });
        aplicar(programa, request);
        return programaEstudioMapper.toResponse(programaEstudioRepository.save(programa));
    }

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public void eliminar(Long id) {
        ProgramaEstudio programa = buscar(id);
        try {
            programaEstudioRepository.delete(programa);
            programaEstudioRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new BusinessRuleException(
                    "No se puede eliminar el programa porque tiene inscripciones asociadas. Puede desactivarlo."
            );
        }
    }

    private ProgramaEstudio buscar(Long id) {
        return programaEstudioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Programa de estudio no encontrado."));
    }

    private void aplicar(ProgramaEstudio programa, ProgramaEstudioRequest request) {
        programa.setNombre(request.nombre().trim());
        programa.setDescripcion(request.descripcion() == null ? null : request.descripcion().trim());
        programa.setEstado(Boolean.TRUE.equals(request.estado()));
    }
}
