package co.edu.sena.resigest.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Entidad JPA que representa la tabla TORRE.
 * Hibernate convierte cada fila de la tabla en un objeto Tower.
 *
 * @author Edwar Stiven Diaz Torres
 */
@Entity
@Table(name = "torre")
public class Tower {

    /** Llave primaria; MySQL la genera con AUTO_INCREMENT (IDENTITY). */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_torre")
    private Integer id;

    /** Numero visible de la torre (1 a 17). */
    @Column(name = "numero_torre", nullable = false, unique = true)
    private Integer towerNumber;

    @Column(name = "nombre", nullable = false, length = 30)
    private String name;

    /** Constructor vacio obligatorio para JPA. */
    public Tower() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getTowerNumber() {
        return towerNumber;
    }

    public void setTowerNumber(Integer towerNumber) {
        this.towerNumber = towerNumber;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
