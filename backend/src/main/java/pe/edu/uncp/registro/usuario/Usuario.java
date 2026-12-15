package pe.edu.uncp.registro.usuario;

import jakarta.persistence.*;

@Entity
@Table(name = "usuarios")
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 150)
    private String correo;

    @Column(nullable = false)
    private String claveHash;

    protected Usuario() {}

    public Usuario(String correo, String claveHash) {
        this.correo = correo;
        this.claveHash = claveHash;
    }

    public String getCorreo() { return correo; }
    public String getClaveHash() { return claveHash; }
}
