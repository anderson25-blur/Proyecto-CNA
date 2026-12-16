package pe.edu.aacd.cna.service;

import pe.edu.aacd.cna.dto.request.LoginRequest;
import pe.edu.aacd.cna.dto.response.AuthResponse;

public interface AuthService {

    AuthResponse login(LoginRequest request);
}
