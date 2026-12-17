package pe.edu.aacd.cna.export;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;

class ReporteExportStrategyTest {

    private final ReporteMetadata metadata = new ReporteMetadata("Programa: Contabilidad", LocalDateTime.of(2026, 12, 14, 10, 0));

    @Test
    void excelYPdfSeGeneranConElMismoContrato() {
        List<InscripcionResponse> filas = List.of(new InscripcionResponse(
                8L, "CNA-000008", "14/12/2026 10:00", "REGISTRADA", "45678912",
                "Ana Lucía", "Quispe Rojas", "I.E. Santa Isabel", 10L, "956412378",
                3L, "Computación e Informática", 1L, "CNA 2026-I"
        ));
        ReporteExportFactory factory = new ReporteExportFactory(List.of(
                new ExcelReporteStrategy(),
                new PdfReporteStrategy()
        ));

        byte[] excel = factory.obtener("XLSX").exportar(filas, metadata);
        byte[] pdf = factory.obtener("pdf").exportar(filas, metadata);

        assertEquals("xlsx", factory.obtener("xlsx").formato());
        assertTrue(new String(excel, 0, 2, StandardCharsets.US_ASCII).startsWith("PK"));
        assertTrue(new String(pdf, 0, 4, StandardCharsets.US_ASCII).startsWith("%PDF"));
    }

    @Test
    void elPdfSeGeneraAunqueNoHayaFilas() {
        byte[] pdf = new PdfReporteStrategy().exportar(List.of(), metadata);

        assertTrue(new String(pdf, 0, 4, StandardCharsets.US_ASCII).startsWith("%PDF"));
    }
}
