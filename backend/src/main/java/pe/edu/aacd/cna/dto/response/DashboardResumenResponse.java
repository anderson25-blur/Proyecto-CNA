package pe.edu.aacd.cna.dto.response;

import java.util.List;

public record DashboardResumenResponse(
        long total,
        long inscritosHoy,
        long programasActivos,
        String convocatoriaVigente,
        long registradas,
        long verificadas,
        long anuladas,
        List<ConteoPrograma> porPrograma,
        List<ConteoEstado> porEstado,
        List<InscripcionResponse> recientes
) {
    public record ConteoPrograma(String programa, long total) {
    }

    public record ConteoEstado(String estado, long total) {
    }
}
