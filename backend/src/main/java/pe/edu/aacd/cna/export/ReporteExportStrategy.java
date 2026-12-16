package pe.edu.aacd.cna.export;

import java.util.List;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;

public interface ReporteExportStrategy {

    String formato();

    String contentType();

    String nombreArchivo();

    byte[] exportar(List<InscripcionResponse> filas, ReporteMetadata metadata);
}
