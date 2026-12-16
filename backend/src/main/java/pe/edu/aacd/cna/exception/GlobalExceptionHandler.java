package pe.edu.aacd.cna.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import pe.edu.aacd.cna.dto.response.ApiErrorResponse;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> validacion(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(error -> fields.put(error.getField(), error.getDefaultMessage()));
        return build(400, "Solicitud inválida", "Revise los campos indicados.", request, fields);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> restricciones(ConstraintViolationException ex, HttpServletRequest request) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getConstraintViolations()
                .forEach(violation -> fields.put(String.valueOf(violation.getPropertyPath()), violation.getMessage()));
        return build(400, "Solicitud inválida", "Los datos enviados no cumplen el formato requerido.", request, fields);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> tipoInvalido(MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        return build(400, "Solicitud inválida", "Uno de los filtros enviados no tiene un valor permitido.", request, null);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> jsonInvalido(HttpMessageNotReadableException ex, HttpServletRequest request) {
        return build(400, "Solicitud inválida", "El cuerpo de la solicitud no tiene un formato válido.", request, null);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> noEncontrado(ResourceNotFoundException ex, HttpServletRequest request) {
        return build(404, "No encontrado", ex.getMessage(), request, null);
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiErrorResponse> duplicado(DuplicateResourceException ex, HttpServletRequest request) {
        return build(409, "Conflicto", ex.getMessage(), request, null);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> integridad(DataIntegrityViolationException ex, HttpServletRequest request) {
        return build(409, "Conflicto", "El registro entra en conflicto con datos ya existentes.", request, null);
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<ApiErrorResponse> regla(BusinessRuleException ex, HttpServletRequest request) {
        return build(422, "Regla de negocio", ex.getMessage(), request, null);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiErrorResponse> credenciales(BadCredentialsException ex, HttpServletRequest request) {
        return build(401, "No autorizado", "Usuario o contraseña incorrectos.", request, null);
    }

    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<ApiErrorResponse> deshabilitado(DisabledException ex, HttpServletRequest request) {
        return build(401, "No autorizado", "El usuario se encuentra deshabilitado.", request, null);
    }

    @ExceptionHandler(ExternalServiceException.class)
    public ResponseEntity<ApiErrorResponse> externo(ExternalServiceException ex, HttpServletRequest request) {
        return build(ex.getStatus(), "Servicio externo", ex.getMessage(), request, null);
    }

    @ExceptionHandler(ExportException.class)
    public ResponseEntity<ApiErrorResponse> exportacion(ExportException ex, HttpServletRequest request) {
        return build(500, "Error de exportación", ex.getMessage(), request, null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> generico(Exception ex, HttpServletRequest request) {
        return build(500, "Error interno", "Ocurrió un error inesperado. Inténtelo nuevamente.", request, null);
    }

    private ResponseEntity<ApiErrorResponse> build(
            int status,
            String error,
            String message,
            HttpServletRequest request,
            Map<String, String> fieldErrors
    ) {
        ApiErrorResponse body = new ApiErrorResponse(
                status,
                error,
                message,
                request.getRequestURI(),
                Instant.now(),
                fieldErrors
        );
        return ResponseEntity.status(status).body(body);
    }
}
