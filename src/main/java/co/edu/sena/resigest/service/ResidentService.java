package co.edu.sena.resigest.service;

import co.edu.sena.resigest.dto.ResidentForm;
import co.edu.sena.resigest.exception.BusinessException;
import co.edu.sena.resigest.model.Apartment;
import co.edu.sena.resigest.model.Resident;
import co.edu.sena.resigest.model.ResidentStatus;
import co.edu.sena.resigest.model.Tower;
import co.edu.sena.resigest.repository.ApartmentRepository;
import co.edu.sena.resigest.repository.ResidentRepository;
import co.edu.sena.resigest.repository.TowerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Logica de negocio del modulo de Gestion de Residentes.
 * Une los repositorios (acceso a datos con Hibernate) con el controlador web.
 * Cada metodo publico corre dentro de una transaccion: si algo falla,
 * los cambios se deshacen (rollback).
 *
 * @author Edwar Stiven Diaz Torres
 */
@Service
@Transactional(readOnly = true)
public class ResidentService {

    private final ResidentRepository residentRepository;
    private final ApartmentRepository apartmentRepository;
    private final TowerRepository towerRepository;

    /** Inyeccion de dependencias por constructor: Spring entrega los repositorios. */
    public ResidentService(ResidentRepository residentRepository,
                           ApartmentRepository apartmentRepository,
                           TowerRepository towerRepository) {
        this.residentRepository = residentRepository;
        this.apartmentRepository = apartmentRepository;
        this.towerRepository = towerRepository;
    }

    // ---------- CONSULTA (Read) ----------

    /** Lista todos los residentes, o los que coinciden con el texto buscado. */
    public List<Resident> listResidents(String searchText) {
        if (searchText == null || searchText.isBlank()) {
            return residentRepository.findAllWithApartment();
        }
        return residentRepository.search(searchText.trim());
    }

    /** Torres para la lista desplegable del formulario. */
    public List<Tower> listTowers() {
        return towerRepository.findAllByOrderByTowerNumberAsc();
    }

    public long countResidents() {
        return residentRepository.count();
    }

    public long countActiveResidents() {
        return residentRepository.countByStatus(ResidentStatus.ACTIVO);
    }

    /** Carga un residente y lo convierte en formulario para editarlo. */
    public ResidentForm getFormById(Integer id) {
        Resident resident = findResident(id);
        ResidentForm form = new ResidentForm();
        form.setDocumentType(resident.getDocumentType());
        form.setDocumentNumber(resident.getDocumentNumber());
        form.setFirstName(resident.getFirstName());
        form.setLastName(resident.getLastName());
        form.setPhone(resident.getPhone());
        form.setEmail(resident.getEmail());
        form.setResidentType(resident.getResidentType());
        form.setStatus(resident.getStatus());
        form.setTowerNumber(resident.getApartment().getTower().getTowerNumber());
        form.setApartmentNumber(resident.getApartment().getNumber());
        return form;
    }

    // ---------- INSERCION (Create) ----------

    /** Registra un residente nuevo. Hibernate ejecuta el INSERT al llamar save(). */
    @Transactional
    public Resident createResident(ResidentForm form) {
        if (residentRepository.existsByDocumentNumber(form.getDocumentNumber().trim())) {
            throw new BusinessException("documentNumber",
                    "Ya existe un residente con el documento " + form.getDocumentNumber());
        }
        Resident resident = new Resident();
        copyFormToEntity(form, resident);
        return residentRepository.save(resident);
    }

    // ---------- ACTUALIZACION (Update) ----------

    /**
     * Actualiza un residente existente. Como el objeto esta dentro de una transaccion,
     * Hibernate detecta los cambios y ejecuta el UPDATE automaticamente (dirty checking).
     */
    @Transactional
    public Resident updateResident(Integer id, ResidentForm form) {
        Resident resident = findResident(id);
        if (residentRepository.existsByDocumentNumberAndIdNot(form.getDocumentNumber().trim(), id)) {
            throw new BusinessException("documentNumber",
                    "El documento " + form.getDocumentNumber() + " ya pertenece a otro residente");
        }
        copyFormToEntity(form, resident);
        return residentRepository.save(resident);
    }

    // ---------- ELIMINACION (Delete) ----------

    /** Elimina un residente por su id. Hibernate ejecuta el DELETE. */
    @Transactional
    public void deleteResident(Integer id) {
        if (!residentRepository.existsById(id)) {
            throw new BusinessException(null, "No existe un residente con id " + id);
        }
        residentRepository.deleteById(id);
    }

    // ---------- Metodos auxiliares privados ----------

    private Resident findResident(Integer id) {
        return residentRepository.findByIdWithApartment(id)
                .orElseThrow(() -> new BusinessException(null, "No existe un residente con id " + id));
    }

    /** Pasa los datos del formulario a la entidad (normalizando espacios y mayusculas). */
    private void copyFormToEntity(ResidentForm form, Resident resident) {
        // Primero se valida el apartamento, antes de modificar el objeto
        Apartment apartment = findApartment(form.getTowerNumber(), form.getApartmentNumber());
        resident.setDocumentType(form.getDocumentType());
        resident.setDocumentNumber(form.getDocumentNumber().trim());
        resident.setFirstName(form.getFirstName().trim());
        resident.setLastName(form.getLastName().trim());
        resident.setPhone(form.getPhone().trim());
        String email = form.getEmail();
        resident.setEmail(email == null || email.isBlank() ? null : email.trim().toLowerCase());
        resident.setResidentType(form.getResidentType());
        resident.setStatus(form.getStatus());
        resident.setApartment(apartment);
    }

    /** Convierte "Torre 5, apto 303" en el apartamento real de la base de datos. */
    private Apartment findApartment(Integer towerNumber, String apartmentNumber) {
        return apartmentRepository.findByTowerTowerNumberAndNumber(towerNumber, apartmentNumber.trim())
                .orElseThrow(() -> new BusinessException("apartmentNumber",
                        "No existe el apartamento " + apartmentNumber + " en la torre " + towerNumber));
    }
}
