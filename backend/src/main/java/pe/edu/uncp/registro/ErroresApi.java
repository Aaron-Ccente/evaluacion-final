package pe.edu.uncp.registro;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.ResponseEntity;

@RestControllerAdvice
public class ErroresApi {
    public record Error(String mensaje) {}

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Error validacion(MethodArgumentNotValidException ex) {
        String campo = ex.getBindingResult().getFieldErrors().getFirst().getField();
        return new Error(switch (campo) {
            case "correo" -> "Ingresa un correo electrónico válido.";
            case "password" -> "La contraseña debe tener entre 8 y 128 caracteres.";
            case "codigo" -> "El código admite hasta 20 letras, números o guiones.";
            case "dni" -> "El DNI debe tener exactamente 8 dígitos.";
            case "carreraProfesional" -> "Revisa la carrera profesional.";
            default -> "Revisa el campo " + campo + ".";
        });
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Error solicitudInvalida() {
        return new Error("Revisa el formato de la solicitud.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Error duplicado(jakarta.servlet.http.HttpServletRequest request) {
        return new Error(request.getServletPath().equals("/register")
                ? "Ya existe una cuenta con ese correo."
                : "Ya existe un estudiante con ese código, DNI o correo.");
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Error> estado(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(new Error(ex.getReason()));
    }
}
