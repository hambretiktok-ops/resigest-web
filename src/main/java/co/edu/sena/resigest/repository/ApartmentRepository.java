package co.edu.sena.resigest.repository;

import co.edu.sena.resigest.model.Apartment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio de la tabla APARTAMENTO.
 *
 * @author Edwar Stiven Diaz Torres
 */
public interface ApartmentRepository extends JpaRepository<Apartment, Integer> {

    /**
     * Busca un apartamento por numero de torre y numero de apartamento.
     * Spring Data arma la consulta leyendo el nombre del metodo:
     * WHERE apartment.tower.towerNumber = ? AND apartment.number = ?
     */
    Optional<Apartment> findByTowerTowerNumberAndNumber(Integer towerNumber, String number);
}
