package pe.edu.uncp.registro.usuario;

import jakarta.validation.Valid;
import org.springframework.web.server.ResponseStatusException;
import pe.edu.uncp.registro.seguridad.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;

    private final TokenService tokens;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder encoder, TokenService tokens) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.tokens = tokens;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Cuenta registrar(@RequestBody @Valid Credenciales datos) {
        Usuario usuario = new Usuario(datos.correo(), encoder.encode(datos.password()));
        usuarios.saveAndFlush(usuario);
        return new Cuenta(usuario.getCorreo());
    }

    @PostMapping("/login")
    public Sesion iniciarSesion(@RequestBody @Valid Credenciales datos) {
        Usuario usuario = usuarios.findByCorreo(datos.correo())
                .filter(u -> encoder.matches(datos.password(), u.getClaveHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Correo o contraseña incorrectos."));
        return new Sesion(usuario.getCorreo(), tokens.generar(usuario.getCorreo()));
    }

    public record Cuenta(String correo) {}
    public record Sesion(String correo, String token) {}
}
