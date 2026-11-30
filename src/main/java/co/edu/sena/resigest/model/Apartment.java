package co.edu.sena.resigest.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Entidad JPA que representa la tabla APARTAMENTO.
 * Relacion: muchos apartamentos pertenecen a una torre (N:1).
 *
 * @author Edwar Stiven Diaz Torres
 */
@Entity
@Table(name = "apartamento")
public class Apartment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_apartamento")
    private Integer id;

    /** Llave foranea id_torre: Hibernate la convierte en el objeto Tower completo. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_torre", nullable = false)
    private Tower tower;

    /** Piso del apartamento (1 a 4). */
    @Column(name = "piso", nullable = false)
    private Integer floor;

    /** Numero visible del apartamento, por ejemplo "204". */
    @Column(name = "numero", nullable = false, length = 10)
    private String number;

    public Apartment() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Tower getTower() {
        return tower;
    }

    public void setTower(Tower tower) {
        this.tower = tower;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public String getNumber() {
        return number;
    }

    public void setNumber(String number) {
        this.number = number;
    }
}
