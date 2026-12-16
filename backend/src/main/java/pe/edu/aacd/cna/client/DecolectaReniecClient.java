package pe.edu.aacd.cna.client;

import java.net.URI;
import java.util.Arrays;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.fasterxml.jackson.databind.JsonNode;

import pe.edu.aacd.cna.dto.response.IdentidadResponse;
import pe.edu.aacd.cna.exception.ExternalServiceException;

@Component
public class DecolectaReniecClient implements IdentityProviderClient {

    private final RestClient restClient;
    private final String urlTemplate;
    private final String token;

    public DecolectaReniecClient(
            RestClient restClient,
            @Value("${app.reniec.url:}") String urlTemplate,
            @Value("${app.reniec.token:}") String token
    ) {
        this.restClient = restClient;
        this.urlTemplate = urlTemplate == null ? "" : urlTemplate.trim();
        this.token = token == null ? "" : token.trim();
    }

    @Override
    public IdentidadResponse consultarDni(String dni) {
        if (urlTemplate.isBlank() || token.isBlank()) {
            throw new ExternalServiceException(
                    "La consulta RENIEC no está configurada. Defina RENIEC_API_URL y RENIEC_API_TOKEN.",
                    503
            );
        }
        if (!urlTemplate.contains("{dni}")) {
            throw new ExternalServiceException("RENIEC_API_URL debe incluir el marcador {dni}.", 503);
        }
        if (dni == null || !dni.matches("\\d{8}")) {
            throw new ExternalServiceException("El DNI enviado no es válido para la consulta RENIEC.", 400);
        }
        String url = urlTemplate.replace("{dni}", dni);
        try {
            JsonNode body = restClient.get()
                    .uri(URI.create(url))
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .header(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (request, response) -> {
                        throw mapStatus(response.getStatusCode().value());
                    })
                    .body(JsonNode.class);
            return mapear(dni, body);
        } catch (ExternalServiceException ex) {
            throw ex;
        } catch (ResourceAccessException ex) {
            throw new ExternalServiceException(
                    "El servicio de RENIEC no está disponible en este momento. Inténtelo nuevamente.",
                    503,
                    ex
            );
        } catch (RestClientException ex) {
            throw new ExternalServiceException("No se pudo consultar RENIEC. Inténtelo nuevamente.", 502, ex);
        }
    }

    private IdentidadResponse mapear(String dni, JsonNode body) {
        if (body == null || body.isNull()) {
            throw new ExternalServiceException("RENIEC no devolvió datos de identidad.", 502);
        }
        if (body.has("success") && body.get("success").isBoolean() && !body.get("success").asBoolean()) {
            throw new ExternalServiceException("No se encontró una identidad asociada a ese DNI en RENIEC.", 404);
        }
        JsonNode data = body.hasNonNull("data") && body.get("data").isObject() ? body.get("data") : body;
        String nombres = texto(data, "first_name", "nombres", "nombresCompletos");
        String paterno = texto(data, "first_last_name", "apellidoPaterno", "apellido_paterno");
        String materno = texto(data, "second_last_name", "apellidoMaterno", "apellido_materno");
        if (paterno.isBlank() && materno.isBlank()) {
            String[] partes = texto(data, "full_name", "nombre_completo", "nombreCompleto").split("\\s+");
            if (partes.length >= 3 && !partes[0].isBlank()) {
                materno = partes[partes.length - 1];
                paterno = partes[partes.length - 2];
                nombres = String.join(" ", Arrays.copyOf(partes, partes.length - 2));
            }
        }
        if (nombres.isBlank() || paterno.isBlank()) {
            throw new ExternalServiceException("La respuesta de RENIEC no incluye los nombres del titular.", 502);
        }
        String apellidos = (paterno + " " + materno).trim();
        return new IdentidadResponse(
                dni,
                nombres,
                apellidos,
                paterno,
                materno,
                true,
                "Identidad recuperada desde RENIEC."
        );
    }

    private String texto(JsonNode node, String... keys) {
        for (String key : keys) {
            JsonNode value = node.get(key);
            if (value != null && !value.isNull()) {
                String raw = value.asText("").trim();
                if (!raw.isBlank() && !"null".equalsIgnoreCase(raw)) {
                    return raw;
                }
            }
        }
        return "";
    }

    private ExternalServiceException mapStatus(int upstream) {
        return switch (upstream) {
            case 400 -> new ExternalServiceException("El DNI enviado no es válido para la consulta RENIEC.", 400);
            case 404 -> new ExternalServiceException("No se encontró una identidad asociada a ese DNI en RENIEC.", 404);
            case 503 -> new ExternalServiceException(
                    "El servicio de RENIEC no está disponible en este momento. Inténtelo nuevamente.",
                    503
            );
            default -> new ExternalServiceException("No se pudo consultar RENIEC. Inténtelo nuevamente.", 502);
        };
    }
}
