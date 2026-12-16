package pe.edu.aacd.cna;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CnaInscripcionesApplication {

    public static void main(String[] args) {
        // App Service ejecuta el contenedor en UTC; las fechas de inscripción y de convocatoria son de Lima.
        TimeZone.setDefault(TimeZone.getTimeZone("America/Lima"));
        SpringApplication.run(CnaInscripcionesApplication.class, args);
    }
}
