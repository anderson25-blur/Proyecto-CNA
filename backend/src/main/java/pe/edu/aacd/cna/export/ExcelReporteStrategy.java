package pe.edu.aacd.cna.export;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.ClientAnchor;
import org.apache.poi.ss.usermodel.CreationHelper;
import org.apache.poi.ss.usermodel.Drawing;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Picture;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Component;

import pe.edu.aacd.cna.dto.response.InscripcionResponse;
import pe.edu.aacd.cna.exception.ExportException;

@Component
public class ExcelReporteStrategy implements ReporteExportStrategy {

    private static final String[] COLUMNAS = {
            "Código", "Fecha", "Estado", "DNI", "Nombres", "Apellidos",
            "Celular", "Colegio", "Programa de estudio", "Convocatoria"
    };

    @Override
    public String formato() {
        return "xlsx";
    }

    @Override
    public String contentType() {
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    @Override
    public String nombreArchivo() {
        return "inscripciones-cna.xlsx";
    }

    @Override
    public byte[] exportar(List<InscripcionResponse> filas, ReporteMetadata metadata) {
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Inscripciones");
            insertarLogo(workbook, sheet);
            escribirTitulo(workbook, sheet, metadata);
            CellStyle header = estiloEncabezado(workbook);
            Row headerRow = sheet.createRow(5);
            for (int i = 0; i < COLUMNAS.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(COLUMNAS[i]);
                cell.setCellStyle(header);
            }
            int rowIndex = 6;
            for (InscripcionResponse fila : filas) {
                Row row = sheet.createRow(rowIndex++);
                String[] valores = {
                        fila.codigo(), fila.fecha(), fila.estado(), fila.dni(), fila.nombres(),
                        fila.apellidos(), fila.celular(), fila.colegio(), fila.programa(), fila.convocatoria()
                };
                for (int i = 0; i < valores.length; i++) {
                    row.createCell(i).setCellValue(valores[i] == null ? "" : valores[i]);
                }
            }
            int[] anchos = {16, 20, 16, 14, 28, 28, 14, 36, 32, 20};
            for (int i = 0; i < anchos.length; i++) {
                sheet.setColumnWidth(i, anchos[i] * 256);
            }
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new ExportException("No se pudo generar el archivo Excel.", ex);
        }
    }

    private void escribirTitulo(Workbook workbook, Sheet sheet, ReporteMetadata metadata) {
        Font titleFont = workbook.createFont();
        titleFont.setBold(true);
        titleFont.setFontHeightInPoints((short) 14);
        titleFont.setColor(IndexedColors.WHITE.getIndex());
        CellStyle title = workbook.createCellStyle();
        title.setFont(titleFont);
        if (title instanceof XSSFCellStyle xssf) {
            xssf.setFillForegroundColor(new XSSFColor(new byte[] {(byte) 11, (byte) 31, (byte) 58}, null));
            xssf.setFillPattern(org.apache.poi.ss.usermodel.FillPatternType.SOLID_FOREGROUND);
        }
        Row row = sheet.createRow(1);
        Cell cell = row.createCell(1);
        cell.setCellValue("IESTP \"Andrés Avelino Cáceres Dorregaray\" — CNA");
        cell.setCellStyle(title);
        Row subtitle = sheet.createRow(2);
        subtitle.createCell(1).setCellValue("Reporte de inscripciones de postulantes");
        Row meta = sheet.createRow(3);
        meta.createCell(1).setCellValue(
                "Emitido: " + metadata.emitido().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))
                        + " · Filtros: " + metadata.filtros()
        );
    }

    private CellStyle estiloEncabezado(Workbook workbook) {
        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.WHITE.getIndex());
        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        if (style instanceof XSSFCellStyle xssf) {
            xssf.setFillForegroundColor(new XSSFColor(new byte[] {(byte) 18, (byte) 45, (byte) 84}, null));
            xssf.setFillPattern(org.apache.poi.ss.usermodel.FillPatternType.SOLID_FOREGROUND);
        }
        return style;
    }

    private void insertarLogo(Workbook workbook, Sheet sheet) {
        try (InputStream input = getClass().getResourceAsStream("/images/logo-cna.png")) {
            if (input == null) {
                return;
            }
            byte[] bytes = input.readAllBytes();
            int picture = workbook.addPicture(bytes, Workbook.PICTURE_TYPE_PNG);
            Drawing<?> drawing = sheet.createDrawingPatriarch();
            CreationHelper helper = workbook.getCreationHelper();
            ClientAnchor anchor = helper.createClientAnchor();
            anchor.setCol1(0);
            anchor.setRow1(0);
            anchor.setCol2(1);
            anchor.setRow2(3);
            Picture logo = drawing.createPicture(anchor, picture);
            logo.resize(1.0);
        } catch (IOException ex) {
            throw new ExportException("No se pudo incorporar el emblema institucional al Excel.", ex);
        }
    }
}
