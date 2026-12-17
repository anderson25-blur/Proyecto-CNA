package pe.edu.aacd.cna.service;

import java.util.List;

import pe.edu.aacd.cna.dto.response.InstitucionEducativaResponse;

public interface InstitucionEducativaService {

    List<InstitucionEducativaResponse> buscarActivas(String termino);
}
