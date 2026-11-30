package co.edu.sena.resigest.controller;

import co.edu.sena.resigest.dto.ResidentForm;
import co.edu.sena.resigest.exception.BusinessException;
import co.edu.sena.resigest.model.Resident;
import co.edu.sena.resigest.model.ResidentStatus;
import co.edu.sena.resigest.model.ResidentType;
import co.edu.sena.resigest.model.Tower;
import co.edu.sena.resigest.service.ResidentService;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;

/**
 * Controlador web (Spring MVC) del modulo de Gestion de Residentes.
 * Recibe las peticiones del navegador, llama al servicio y elige la vista Thymeleaf.
 *
 * Rutas:
 *   GET  /residentes                 -> lista y busqueda
 *   GET  /residentes/nuevo           -> formulario vacio
 *   POST /residentes                 -> registrar (INSERT)
 *   GET  /residentes/{id}/editar     -> formulario con datos
 *   POST /residentes/{id}            -> actualizar (UPDATE)
 *   POST /residentes/{id}/eliminar   -> eliminar (DELETE)
 *
 * @author Edwar Stiven Diaz Torres
 */
@Controller
@RequestMapping("/residentes")
public class ResidentController {

    private static final String VIEW_LIST = "residents/list";
    private static final String VIEW_FORM = "residents/form";
    private static final String REDIRECT_LIST = "redirect:/residentes";

    private final ResidentService residentService;

    public ResidentController(ResidentService residentService) {
        this.residentService = residentService;
    }

    // ---------- Datos comunes para las listas desplegables del formulario ----------

    @ModelAttribute("towers")
    public List<Tower> towers() {
        return residentService.listTowers();
    }

    @ModelAttribute("residentTypes")
    public ResidentType[] residentTypes() {
        return ResidentType.values();
    }

    @ModelAttribute("statuses")
    public ResidentStatus[] statuses() {
        return ResidentStatus.values();
    }

    @ModelAttribute("documentTypes")
    public List<String> documentTypes() {
        return List.of("CC", "CE", "TI", "PA");
    }

    // ---------- CONSULTA: GET ----------

    /** Muestra la tabla de residentes. El parametro ?buscar= filtra por nombre o documento. */
    @GetMapping
    public String listResidents(@RequestParam(name = "buscar", required = false) String searchText,
                                Model model) {
        List<Resident> residents = residentService.listResidents(searchText);
        model.addAttribute("residents", residents);
        model.addAttribute("searchText", searchText);
        model.addAttribute("totalResidents", residentService.countResidents());
        model.addAttribute("activeResidents", residentService.countActiveResidents());
        return VIEW_LIST;
    }

    /** Muestra el formulario vacio para registrar un residente. */
    @GetMapping("/nuevo")
    public String showCreateForm(Model model) {
        model.addAttribute("residentForm", new ResidentForm());
        model.addAttribute("residentId", null);
        return VIEW_FORM;
    }

    /** Muestra el formulario con los datos del residente a editar. */
    @GetMapping("/{id}/editar")
    public String showEditForm(@PathVariable Integer id, Model model, RedirectAttributes redirectAttributes) {
        try {
            model.addAttribute("residentForm", residentService.getFormById(id));
            model.addAttribute("residentId", id);
            return VIEW_FORM;
        } catch (BusinessException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
            return REDIRECT_LIST;
        }
    }

    // ---------- INSERCION: POST ----------

    /**
     * Recibe el formulario de registro. @Valid ejecuta las validaciones del DTO y
     * BindingResult guarda los errores para mostrarlos en el mismo formulario.
     */
    @PostMapping
    public String createResident(@Valid @ModelAttribute("residentForm") ResidentForm form,
                                 BindingResult bindingResult,
                                 Model model,
                                 RedirectAttributes redirectAttributes) {
        model.addAttribute("residentId", null);
        if (bindingResult.hasErrors()) {
            return VIEW_FORM;
        }
        try {
            Resident saved = residentService.createResident(form);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Residente " + saved.getFullName() + " registrado correctamente");
            return REDIRECT_LIST;
        } catch (BusinessException ex) {
            addBusinessError(bindingResult, ex);
            return VIEW_FORM;
        }
    }

    // ---------- ACTUALIZACION: POST ----------

    @PostMapping("/{id}")
    public String updateResident(@PathVariable Integer id,
                                 @Valid @ModelAttribute("residentForm") ResidentForm form,
                                 BindingResult bindingResult,
                                 Model model,
                                 RedirectAttributes redirectAttributes) {
        model.addAttribute("residentId", id);
        if (bindingResult.hasErrors()) {
            return VIEW_FORM;
        }
        try {
            Resident updated = residentService.updateResident(id, form);
            redirectAttributes.addFlashAttribute("successMessage",
                    "Residente " + updated.getFullName() + " actualizado correctamente");
            return REDIRECT_LIST;
        } catch (BusinessException ex) {
            addBusinessError(bindingResult, ex);
            return VIEW_FORM;
        }
    }

    // ---------- ELIMINACION: POST ----------

    /** Se usa POST (no GET) porque eliminar modifica datos. */
    @PostMapping("/{id}/eliminar")
    public String deleteResident(@PathVariable Integer id, RedirectAttributes redirectAttributes) {
        try {
            residentService.deleteResident(id);
            redirectAttributes.addFlashAttribute("successMessage", "Residente eliminado correctamente");
        } catch (BusinessException ex) {
            redirectAttributes.addFlashAttribute("errorMessage", ex.getMessage());
        }
        return REDIRECT_LIST;
    }

    // ---------- Metodos auxiliares ----------

    /** Muestra el error de negocio debajo del campo correspondiente o arriba del formulario. */
    private void addBusinessError(BindingResult bindingResult, BusinessException ex) {
        if (ex.getField() != null) {
            bindingResult.rejectValue(ex.getField(), "business", ex.getMessage());
        } else {
            bindingResult.reject("business", ex.getMessage());
        }
    }
}
