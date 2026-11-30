package co.edu.sena.resigest.dto;

import co.edu.sena.resigest.model.ResidentStatus;
import co.edu.sena.resigest.model.ResidentType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Objeto de transferencia (DTO) con los datos del formulario HTML de residentes.
 * Las anotaciones de Bean Validation revisan los datos en el servidor
 * antes de llegar al servicio; los mensajes se muestran debajo de cada campo.
 *
 * @author Edwar Stiven Diaz Torres
 */
public class ResidentForm {

    @NotBlank(message = "Seleccione el tipo de documento")
    @Pattern(regexp = "CC|CE|TI|PA", message = "Tipo de documento no valido")
    private String documentType;

    @NotBlank(message = "El numero de documento es obligatorio")
    @Size(max = 20, message = "Maximo 20 caracteres")
    @Pattern(regexp = "^[A-Za-z0-9]*$", message = "Solo letras y numeros, sin espacios ni puntos")
    private String documentNumber;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 60, message = "Maximo 60 caracteres")
    private String firstName;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(max = 60, message = "Maximo 60 caracteres")
    private String lastName;

    @NotBlank(message = "El celular es obligatorio")
    @Pattern(regexp = "^3\\d{9}$", message = "Debe ser un celular de 10 digitos que empiece por 3")
    private String phone;

    /** Opcional: si se escribe, debe tener formato de correo. */
    @Email(message = "El correo no tiene un formato valido")
    @Size(max = 100, message = "Maximo 100 caracteres")
    private String email;

    @NotNull(message = "Seleccione el tipo de residente")
    private ResidentType residentType;

    @NotNull(message = "Seleccione el estado")
    private ResidentStatus status = ResidentStatus.ACTIVO;

    @NotNull(message = "Seleccione la torre")
    @Min(value = 1, message = "La torre debe estar entre 1 y 17")
    @Max(value = 17, message = "La torre debe estar entre 1 y 17")
    private Integer towerNumber;

    @NotBlank(message = "El apartamento es obligatorio")
    @Pattern(regexp = "^[1-4]0[1-4]$", message = "Use el formato piso + apto: 101 a 404")
    private String apartmentNumber;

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

    public Integer getTowerNumber() {
        return towerNumber;
    }

    public void setTowerNumber(Integer towerNumber) {
        this.towerNumber = towerNumber;
    }

    public String getApartmentNumber() {
        return apartmentNumber;
    }

    public void setApartmentNumber(String apartmentNumber) {
        this.apartmentNumber = apartmentNumber;
    }
}
