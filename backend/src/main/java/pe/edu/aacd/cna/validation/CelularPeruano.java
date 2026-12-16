package pe.edu.aacd.cna.validation;

import java.util.Set;
import java.util.regex.Pattern;

import pe.edu.aacd.cna.exception.BusinessRuleException;

public final class CelularPeruano {

    public static final String MENSAJE =
            "Ingrese un número de celular peruano válido (no se permiten números repetitivos o de prueba)";

    /** 9 dígitos que empiezan con 9, salvo que los 8 siguientes sean el mismo dígito. */
    public static final String PATRON_REPETIDOS = "^(?!9(\\d)\\1{7}$)9\\d{8}$";

    public static final String PATRON = "^(?!9(\\d)\\1{7}$)(?!987654321$)(?!912345678$)9\\d{8}$";

    private static final Pattern COMPILADO = Pattern.compile(PATRON);
    private static final Set<String> SECUENCIAS = Set.of("987654321", "912345678");

    private CelularPeruano() {
    }

    public static void validar(String celular) {
        if (celular == null || SECUENCIAS.contains(celular) || !COMPILADO.matcher(celular).matches()) {
            throw new BusinessRuleException(MENSAJE);
        }
    }
}
