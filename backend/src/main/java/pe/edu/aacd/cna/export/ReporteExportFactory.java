package pe.edu.aacd.cna.export;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.exception.ExportException;

@Component
public class ReporteExportFactory {

    private final Map<String, ReporteExportStrategy> strategies;

    public ReporteExportFactory(List<ReporteExportStrategy> strategies) {
        this.strategies = strategies.stream()
                .collect(Collectors.toMap(strategy -> strategy.formato().toLowerCase(Locale.ROOT), Function.identity()));
    }

    public ReporteExportStrategy obtener(String formato) {
        if (formato == null || formato.isBlank()) {
            throw new ExportException("Debe indicar el formato del reporte (xlsx o pdf).");
        }
        ReporteExportStrategy strategy = strategies.get(formato.trim().toLowerCase(Locale.ROOT));
        if (strategy == null) {
            throw new ExportException("Formato de reporte no soportado. Use xlsx o pdf.");
        }
        return strategy;
    }
}
