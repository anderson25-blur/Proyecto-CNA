package pe.edu.aacd.cna.service;

import java.util.List;

import pe.edu.aacd.cna.dto.request.UsuarioRequest;
import pe.edu.aacd.cna.dto.response.UsuarioResponse;

public interface UsuarioAdminService {

    List<UsuarioResponse> listar();

    UsuarioResponse crear(UsuarioRequest request);

    UsuarioResponse actualizar(Long id, UsuarioRequest request);

    void eliminar(Long id);
}
