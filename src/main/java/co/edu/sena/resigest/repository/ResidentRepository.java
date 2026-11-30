package co.edu.sena.resigest.repository;

import co.edu.sena.resigest.model.Resident;
import co.edu.sena.resigest.model.ResidentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio de la tabla RESIDENTE.
 * Las consultas con @Query estan escritas en JPQL (se consultan las clases Java,
 * no las tablas) y Hibernate las traduce a SQL para MySQL/MariaDB.
 * JOIN FETCH trae el apartamento y la torre en la misma consulta.
 *
 * @author Edwar Stiven Diaz Torres
 */
public interface ResidentRepository extends JpaRepository<Resident, Integer> {

    /** Todos los residentes ordenados por torre, apartamento y apellido. */
    @Query("SELECT r FROM Resident r JOIN FETCH r.apartment a JOIN FETCH a.tower t "
            + "ORDER BY t.towerNumber, a.number, r.lastName")
    List<Resident> findAllWithApartment();

    /** Busca por nombre completo o numero de documento (no distingue mayusculas). */
    @Query("SELECT r FROM Resident r JOIN FETCH r.apartment a JOIN FETCH a.tower t "
            + "WHERE LOWER(CONCAT(r.firstName, ' ', r.lastName)) LIKE LOWER(CONCAT('%', :text, '%')) "
            + "OR r.documentNumber LIKE CONCAT('%', :text, '%') "
            + "ORDER BY t.towerNumber, a.number, r.lastName")
    List<Resident> search(@Param("text") String text);

    /** Un residente con su apartamento y torre (para el formulario de edicion). */
    @Query("SELECT r FROM Resident r JOIN FETCH r.apartment a JOIN FETCH a.tower WHERE r.id = :id")
    Optional<Resident> findByIdWithApartment(@Param("id") Integer id);

    /** true si ya existe un residente con ese documento (para registrar). */
    boolean existsByDocumentNumber(String documentNumber);

    /** true si el documento lo tiene OTRO residente (para actualizar). */
    boolean existsByDocumentNumberAndIdNot(String documentNumber, Integer id);

    /** Cantidad de residentes en un estado (tarjeta de resumen). */
    long countByStatus(ResidentStatus status);
}
