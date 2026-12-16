package pe.edu.aacd.cna.service;

import pe.edu.aacd.cna.dto.request.InscripcionPublicaRequest;
import pe.edu.aacd.cna.dto.response.InscripcionResponse;

public interface InscripcionPublicaService {

    InscripcionResponse registrar(InscripcionPublicaRequest request);
}
