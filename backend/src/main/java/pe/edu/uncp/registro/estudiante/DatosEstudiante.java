package pe.edu.uncp.registro.estudiante;

import jakarta.validation.constraints.*;

public record DatosEstudiante(
    @NotBlank @Pattern(regexp = "[A-Za-z0-9-]{1,20}") String codigo,
    @NotBlank @Pattern(regexp = "[0-9]{8}") String dni,
    @NotBlank @Size(max = 80) String nombres,
    @NotBlank @Size(max = 80) String apellidos,
    @NotBlank @Email @Size(max = 150) String correo,
    @NotBlank @Size(max = 120) String carreraProfesional
) {}
