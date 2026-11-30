package co.edu.sena.resigest.repository;

import co.edu.sena.resigest.model.Tower;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio de la tabla TORRE.
 * Al extender JpaRepository, Spring Data genera automaticamente
 * findAll, findById, save, deleteById, count, etc.
 *
 * @author Edwar Stiven Diaz Torres
 */
public interface TowerRepository extends JpaRepository<Tower, Integer> {

    /** Consulta derivada del nombre del metodo: SELECT ... ORDER BY numero_torre ASC. */
    List<Tower> findAllByOrderByTowerNumberAsc();
}
