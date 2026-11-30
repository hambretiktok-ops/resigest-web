package co.edu.sena.resigest.exception;

/**
 * Excepcion para reglas de negocio que no se pueden validar con anotaciones,
 * por ejemplo: documento repetido o apartamento inexistente.
 * Guarda el campo del formulario al que pertenece el error para mostrarlo ahi.
 *
 * @author Edwar Stiven Diaz Torres
 */
public class BusinessException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    /** Nombre del campo del formulario (null si el error es general). */
    private final String field;

    public BusinessException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String getField() {
        return field;
    }
}
