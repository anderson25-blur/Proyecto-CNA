package pe.edu.aacd.cna.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({"/login", "/acceso-denegado", "/admin", "/admin/{*path}"})
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
