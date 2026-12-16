package pe.edu.aacd.cna.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import pe.edu.aacd.cna.entity.enums.RolUsuario;

public record UsuarioRequest(
        @NotBlank(message = "El usuario es obligatorio")
        @Size(min = 4, max = 40, message = "El usuario debe tener entre 4 y 40 caracteres")
        @Pattern(regexp = "^[a-zA-Z0-9._-]+$", message = "El usuario solo puede contener letras, números, punto, guion y guion bajo")
        String usuario,
        @Size(max = 80, message = "La contraseña no puede superar 80 caracteres")
        String password,
        @NotNull(message = "El rol es obligatorio")
        RolUsuario rol,
        @NotNull(message = "Debe indicar si el usuario está activo")
        Boolean estado
) {
}
