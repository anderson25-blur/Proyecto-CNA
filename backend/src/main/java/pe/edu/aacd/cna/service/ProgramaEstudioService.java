package pe.edu.aacd.cna.service;

import java.util.List;

import pe.edu.aacd.cna.dto.request.ProgramaEstudioRequest;
import pe.edu.aacd.cna.dto.response.ProgramaEstudioResponse;

public interface ProgramaEstudioService {

    List<ProgramaEstudioResponse> listarActivos();

    List<ProgramaEstudioResponse> listarCatalogo();

    List<ProgramaEstudioResponse> listarTodos();

    ProgramaEstudioResponse obtener(Long id);

    ProgramaEstudioResponse crear(ProgramaEstudioRequest request);

    ProgramaEstudioResponse actualizar(Long id, ProgramaEstudioRequest request);

    void eliminar(Long id);
}
