package co.edu.sena.resigest.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entidad JPA que representa la tabla RESIDENTE.
 * Con Hibernate ya no se escriben a mano los INSERT, UPDATE ni DELETE:
 * Hibernate los genera a partir de este mapeo (ORM: Object-Relational Mapping).
 *
 * @author Edwar Stiven Diaz Torres
 */
@Entity
@Table(name = "residente")
public class Resident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_residente")
    private Integer id;

    @Column(name = "tipo_documento", nullable = false, length = 5)
    private String documentType;

    @Column(name = "numero_documento", nullable = false, unique = true, length = 20)
    private String documentNumber;

    @Column(name = "nombres", nullable = false, length = 60)
    private String firstName;

    @Column(name = "apellidos", nullable = false, length = 60)
    private String lastName;

    @Column(name = "telefono", nullable = false, length = 15)
    private String phone;

    @Column(name = "correo", length = 100)
    private String email;

    /** EnumType.STRING guarda el texto (PROPIETARIO) y no la posicion (0). */
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_residente", nullable = false)
    private ResidentType residentType;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false)
    private ResidentStatus status;

    /** Relacion N:1: muchos residentes pueden vivir en un mismo apartamento. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_apartamento", nullable = false)
    private Apartment apartment;

    /** Fecha de ingreso al conjunto, digitada en el formulario. */
    @Column(name = "fecha_ingreso", nullable = false)
    private LocalDate admissionDate;

    /** La fecha la asigna MySQL (DEFAULT CURRENT_TIMESTAMP); Java solo la lee. */
    @Column(name = "fecha_registro", insertable = false, updatable = false)
    private LocalDateTime registeredAt;

    public Resident() {
    }

    /** Nombre completo para mostrar en la vista. */
    public String getFullName() {
        return firstName + " " + lastName;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getDocumentType() {
        return documentType;
    }

    public void setDocumentType(String documentType) {
        this.documentType = documentType;
    }

    public String getDocumentNumber() {
        return documentNumber;
    }

    public void setDocumentNumber(String documentNumber) {
        this.documentNumber = documentNumber;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public LocalDate getAdmissionDate() {
        return admissionDate;
    }

    public void setAdmissionDate(LocalDate admissionDate) {
        this.admissionDate = admissionDate;
    }

    public ResidentType getResidentType() {
        return residentType;
    }

    public void setResidentType(ResidentType residentType) {
        this.residentType = residentType;
    }

    public ResidentStatus getStatus() {
        return status;
    }

    public void setStatus(ResidentStatus status) {
        this.status = status;
    }

    public Apartment getApartment() {
        return apartment;
    }

    public void setApartment(Apartment apartment) {
        this.apartment = apartment;
    }

    public LocalDateTime getRegisteredAt() {
        return registeredAt;
    }

    public void setRegisteredAt(LocalDateTime registeredAt) {
        this.registeredAt = registeredAt;
    }
}
