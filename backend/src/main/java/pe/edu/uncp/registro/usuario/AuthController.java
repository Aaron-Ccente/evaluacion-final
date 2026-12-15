package pe.edu.uncp.registro.usuario;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Cuenta registrar(@RequestBody @Valid Credenciales datos) {
        Usuario usuario = new Usuario(datos.correo(), encoder.encode(datos.password()));
        usuarios.saveAndFlush(usuario);
        return new Cuenta(usuario.getCorreo());
    }

    public record Cuenta(String correo) {}
}
