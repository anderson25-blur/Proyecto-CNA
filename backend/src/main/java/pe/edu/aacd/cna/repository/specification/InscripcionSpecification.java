package pe.edu.aacd.cna.repository.specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import pe.edu.aacd.cna.entity.Inscripcion;
import pe.edu.aacd.cna.entity.enums.EstadoInscripcion;
import pe.edu.aacd.cna.exception.BusinessRuleException;

/**
 * Filtros de inscripción con Criteria API. El texto de búsqueda viaja como
 * parámetro enlazado; no se concatena SQL ni JPQL.
 */
public final class InscripcionSpecification {

    private static final Map<String, String> SORT_FIELDS = Map.of(
            "fecha", "fecha",
            "estado", "estado",
            "dni", "postulante.dni",
            "apellidos", "postulante.apellidos"
    );

    private InscripcionSpecification() {
    }

    public static String escapeLike(String termino) {
        StringBuilder escaped = new StringBuilder(termino.length());
        for (int i = 0; i < termino.length(); i++) {
            char character = termino.charAt(i);
            if (character == '\\' || character == '%' || character == '_') {
                escaped.append('\\');
            }
            escaped.append(character);
        }
        return escaped.toString();
    }

    public static Sort ordenar(String sortBy, String sortDir) {
        String key = sortBy == null || sortBy.isBlank() ? "fecha" : sortBy.trim().toLowerCase(Locale.ROOT);
        String property = SORT_FIELDS.get(key);
        if (property == null) {
            throw new BusinessRuleException("El campo de ordenamiento no está permitido.");
        }
        if (sortDir != null && !sortDir.isBlank()
                && !sortDir.equalsIgnoreCase("asc")
                && !sortDir.equalsIgnoreCase("desc")) {
            throw new BusinessRuleException("La dirección de ordenamiento no está permitida.");
        }
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(direction, property);
    }

    public static Specification<Inscripcion> conFiltros(
            String q,
            Long programaId,
            EstadoInscripcion estado,
            Long convocatoriaId
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                    query.distinct(true);
                }
                String pattern = "%" + escapeLike(q.trim().toLowerCase(Locale.ROOT)) + "%";
                Join<Inscripcion, ?> postulante = root.join("postulante", JoinType.INNER);
                predicates.add(cb.or(
                        cb.like(cb.lower(postulante.get("dni")), pattern, '\\'),
                        cb.like(cb.lower(postulante.get("nombres")), pattern, '\\'),
                        cb.like(cb.lower(postulante.get("apellidos")), pattern, '\\'),
                        cb.like(cb.lower(postulante.get("colegio")), pattern, '\\')
                ));
            }
            if (programaId != null) {
                predicates.add(cb.equal(root.get("programa").get("id"), programaId));
            }
            if (estado != null) {
                predicates.add(cb.equal(root.get("estado"), estado));
            }
            if (convocatoriaId != null) {
                predicates.add(cb.equal(root.get("convocatoria").get("id"), convocatoriaId));
            }
            if (predicates.isEmpty()) {
                return cb.conjunction();
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
