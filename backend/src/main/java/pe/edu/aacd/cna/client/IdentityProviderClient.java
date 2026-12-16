package pe.edu.aacd.cna.client;

import pe.edu.aacd.cna.dto.response.IdentidadResponse;

public interface IdentityProviderClient {

    IdentidadResponse consultarDni(String dni);
}
