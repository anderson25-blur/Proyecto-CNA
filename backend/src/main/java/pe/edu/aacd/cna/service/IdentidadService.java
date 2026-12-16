package pe.edu.aacd.cna.service;

import pe.edu.aacd.cna.dto.response.IdentidadResponse;

public interface IdentidadService {

    IdentidadResponse consultar(String dni);
}
