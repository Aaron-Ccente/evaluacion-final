package pe.edu.uncp.registro.estudiante;

import jakarta.persistence.*;
import java.util.Locale;

@Entity
@Table(name = "estudiantes")
public class Estudiante {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String codigo;

    @Column(nullable = false, unique = true, length = 8)
    private String dni;

    @Column(nullable = false, length = 80)
    private String nombres;

    @Column(nullable = false, length = 80)
    private String apellidos;

    @Column(nullable = false, unique = true, length = 150)
    private String correo;

    @Column(nullable = false, length = 120)
    private String carreraProfesional;

    protected Estudiante() {}

    public Estudiante(DatosEstudiante datos) {
        actualizar(datos);
    }

    public void actualizar(DatosEstudiante datos) {
        codigo = datos.codigo().strip().toUpperCase(Locale.ROOT);
        dni = datos.dni();
        nombres = datos.nombres().strip();
        apellidos = datos.apellidos().strip();
        correo = datos.correo().strip().toLowerCase(Locale.ROOT);
        carreraProfesional = datos.carreraProfesional().strip();
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getDni() { return dni; }
    public String getNombres() { return nombres; }
    public String getApellidos() { return apellidos; }
    public String getCorreo() { return correo; }
    public String getCarreraProfesional() { return carreraProfesional; }
}
