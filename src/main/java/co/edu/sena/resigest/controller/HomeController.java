package co.edu.sena.resigest.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Pagina de inicio: redirige al modulo de residentes.
 *
 * @author Edwar Stiven Diaz Torres
 */
@Controller
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "redirect:/residentes";
    }
}
