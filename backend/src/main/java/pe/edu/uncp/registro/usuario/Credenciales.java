package pe.edu.uncp.registro.usuario;

import jakarta.validation.constraints.*;
import java.util.Locale;

public record Credenciales(
    @NotBlank @Email @Size(max = 150) String correo,
    @NotBlank @Size(min = 8, max = 128) String password
) {
    public Credenciales {
        if (correo != null) correo = correo.strip().toLowerCase(Locale.ROOT);
    }
}
