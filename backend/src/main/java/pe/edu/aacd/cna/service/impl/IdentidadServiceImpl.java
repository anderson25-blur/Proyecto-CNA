package pe.edu.aacd.cna.service.impl;

import org.springframework.stereotype.Service;

import pe.edu.aacd.cna.client.IdentityProviderClient;
import pe.edu.aacd.cna.dto.response.IdentidadResponse;
import pe.edu.aacd.cna.exception.BusinessRuleException;
import pe.edu.aacd.cna.service.IdentidadService;

@Service
public class IdentidadServiceImpl implements IdentidadService {

    private final IdentityProviderClient identityProviderClient;

    public IdentidadServiceImpl(IdentityProviderClient identityProviderClient) {
        this.identityProviderClient = identityProviderClient;
    }

    @Override
    public IdentidadResponse consultar(String dni) {
        if (dni == null || !dni.matches("\\d{8}")) {
            throw new BusinessRuleException("El DNI debe tener exactamente 8 dígitos.");
        }
        return identityProviderClient.consultarDni(dni);
    }
}
