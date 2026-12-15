package pe.edu.uncp.registro;

import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import pe.edu.uncp.registro.usuario.UsuarioRepository;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class RegistroApplicationTests {
    @Value("${local.server.port}") int puerto;
    @Autowired UsuarioRepository usuarios;
    @Autowired JwtEncoder encoder;

    private final HttpClient cliente = HttpClient.newHttpClient();
    private final ObjectMapper json = new ObjectMapper();
    private static final String ESTUDIANTE = """
            {"codigo":"a0001","dni":"00123456","nombres":"Inés","apellidos":"Ruiz",
             "correo":"ines@example.org","carreraProfesional":"Ingeniería de Sistemas"}
            """;

    private String enviar(String metodo, String ruta, String datos, String token, int estado) throws Exception {
        var cuerpo = datos == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(datos);
        var peticion = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + puerto + ruta))
                .header("Content-Type", "application/json").method(metodo, cuerpo);
        if (token != null) peticion.header("Authorization", "Bearer " + token);
        var respuesta = cliente.send(peticion.build(), HttpResponse.BodyHandlers.ofString());
        assertEquals(estado, respuesta.statusCode(), metodo + " " + ruta + " " + respuesta.body());
        return respuesta.body();
    }

    private String cuenta(String correo) throws Exception {
        String datos = "{\"correo\":\"" + correo + "\",\"password\":\"prueba-local\"}";
        String respuesta = enviar("POST", "/register", datos, null, 201);
        assertFalse(respuesta.contains("prueba-local"));
        assertFalse(respuesta.contains("claveHash"));
        String sesion = enviar("POST", "/login", datos, null, 200);
        return json.readTree(sesion).get("token").asString();
    }

    @Test
    void registroNormalizaCorreoYProtegeLaClave() throws Exception {
        cuenta("PERSONA@example.org");
        assertNotEquals("prueba-local", usuarios.findByCorreo("persona@example.org").orElseThrow().getClaveHash());
        String incorrecto = """
                {"correo":"persona@example.org","password":"otra-clave"}
                """;
        enviar("POST", "/register", incorrecto, null, 409);
        enviar("POST", "/login", incorrecto, null, 401);
        enviar("POST", "/register", incorrecto.replace("otra-clave", "abc"), null, 400);
    }

    @Test
    void protegeLasCuatroOperaciones() throws Exception {
        enviar("GET", "/students", null, null, 401);
        enviar("POST", "/students", ESTUDIANTE, null, 401);
        enviar("PUT", "/students/1", ESTUDIANTE, null, 401);
        enviar("DELETE", "/students/1", null, null, 401);
        enviar("GET", "/students", null, "token.invalido", 401);
    }

    @Test
    void rechazaJwtVencidoYFirmaAlterada() throws Exception {
        var claims = JwtClaimsSet.builder().issuer("registro-uncp").subject("prueba@example.org")
                .issuedAt(Instant.now().minusSeconds(7200)).expiresAt(Instant.now().minusSeconds(120)).build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        var caducado = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        enviar("GET", "/students", null, caducado, 401);
        String token = cuenta("firma@example.org");
        int inicio = token.lastIndexOf('.') + 1;
        String alterado = token.substring(0, inicio) + (token.charAt(inicio) == 'a' ? 'b' : 'a') + token.substring(inicio + 1);
        enviar("GET", "/students", null, alterado, 401);
    }

    @Test
    void registraListaEditaYEliminaEstudiante() throws Exception {
        String token = cuenta("gestion@example.org");
        enviar("POST", "/students", ESTUDIANTE.replace("00123456", "123"), token, 400);
        String alta = enviar("POST", "/students", ESTUDIANTE, token, 201);
        var estudiante = json.readTree(alta);
        assertEquals("00123456", estudiante.get("dni").asString());
        assertEquals("A0001", estudiante.get("codigo").asString());
        enviar("POST", "/students", ESTUDIANTE, token, 409);
        String ruta = "/students/" + estudiante.get("id").asLong();
        enviar("PUT", ruta, ESTUDIANTE.replace("Inés", "Inés Ana"), token, 200);
        String lista = enviar("GET", "/students", null, token, 200);
        assertEquals("Inés Ana", json.readTree(lista).get(0).get("nombres").asString());
        enviar("DELETE", ruta, null, token, 204);
        assertEquals("[]", enviar("GET", "/students", null, token, 200));
        enviar("DELETE", ruta, null, token, 404);
        enviar("PUT", ruta, ESTUDIANTE, token, 404);
    }
}
