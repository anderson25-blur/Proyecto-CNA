package pe.edu.aacd.cna.service;

import java.util.List;

import pe.edu.aacd.cna.dto.request.ConvocatoriaRequest;
import pe.edu.aacd.cna.dto.response.ConvocatoriaResponse;

public interface ConvocatoriaService {

    ConvocatoriaResponse obtenerActiva();

    List<ConvocatoriaResponse> listarCatalogo();

    List<ConvocatoriaResponse> listar();

    ConvocatoriaResponse crear(ConvocatoriaRequest request);

    ConvocatoriaResponse actualizar(Long id, ConvocatoriaRequest request);

    void eliminar(Long id);
}
